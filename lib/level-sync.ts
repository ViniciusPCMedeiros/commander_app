import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { computeElo, computeLevels, computePromotions, type LevelInput, type LevelPart } from "@/lib/level";
import { loadSeasons } from "@/lib/seasons-data";
import { fetchAll } from "@/lib/supabase/fetch-all";

const CHUNK = 200;

/**
 * Assinatura barata do que entra no XP (partidas aprovadas, conquistas, conquistas de
 * temporada e contratos aprovados): se não mudou desde o último cálculo, a sincronização não relê o histórico.
 */
async function signature(admin: SupabaseClient) {
  const stat = async (table: string, column: string, filter?: [string, string]) => {
    let count = admin.from(table).select("*", { count: "exact", head: true });
    let last = admin.from(table).select(column).order(column, { ascending: false }).limit(1);
    if (filter) {
      count = count.eq(...filter);
      last = last.eq(...filter);
    }
    const [{ count: n }, { data }] = await Promise.all([count, last.maybeSingle()]);
    return `${n ?? 0}@${(data as Record<string, string> | null)?.[column] ?? "-"}`;
  };
  const parts = await Promise.all([
    stat("matches", "validated_at", ["status", "approved"]),
    stat("user_achievements", "unlocked_at"),
    stat("season_unlocks", "unlocked_at"),
    stat("contract_claims", "decided_at", ["status", "approved"]),
    stat("users", "created_at"),
  ]);
  return parts.join("|");
}

/** Lê todo o histórico que dá XP. */
async function loadInput(admin: SupabaseClient): Promise<LevelInput & { hidden: string[] }> {
  const [parts, achievements, seasonUnlocks, seasons, claims, { data: users }] = await Promise.all([
    fetchAll<LevelPart>((from, to) =>
      admin
        .from("approved_participations")
        .select("match_id, pilot_id, deck_id, is_winner, elimination_reason, eliminated_by, played_at")
        .order("id")
        .range(from, to),
    ),
    fetchAll<LevelInput["achievements"][number]>((from, to) =>
      admin
        .from("user_achievements")
        .select("user_id, achievement_id, unlocked_at")
        .order("user_id")
        .order("achievement_id")
        .range(from, to),
    ),
    fetchAll<LevelInput["seasonUnlocks"][number]>((from, to) =>
      admin
        .from("season_unlocks")
        .select("user_id, season_id, achievement_key, unlocked_at")
        .order("season_id")
        .order("user_id")
        .order("achievement_key")
        .range(from, to),
    ),
    loadSeasons(admin),
    fetchAll<LevelInput["claims"][number]>((from, to) =>
      admin
        .from("contract_claims")
        .select("user_id, match_id, points")
        .eq("status", "approved")
        .order("id")
        .range(from, to),
    ),
    admin.from("users").select("id, role"),
  ]);
  // O root não tem nível nem habilidade
  const visible = new Set((users ?? []).filter((u) => u.role !== "root").map((u) => u.id as string));
  const hidden = (users ?? []).filter((u) => u.role === "root").map((u) => u.id as string);
  return { parts, achievements, seasonUnlocks, seasons, claims, visible, hidden };
}

async function upsertAll(admin: SupabaseClient, table: string, rows: object[], onConflict: string) {
  for (let i = 0; i < rows.length; i += CHUNK) {
    const { error } = await admin.from(table).upsert(rows.slice(i, i + CHUNK), { onConflict });
    if (error) throw error;
  }
}

/**
 * Recalcula o nível (XP), as subidas de faixa e o Elo de todo mundo e grava nas
 * tabelas user_levels, level_promotions e user_skill. Roda no fim da sincronização
 * de conquistas (depois de cada partida aprovada e a cada 5 min); sem mudança nos
 * dados, não faz nada. Retorna quantas subidas de faixa novas apareceram.
 */
export async function syncLevels(admin: SupabaseClient): Promise<{ skipped: boolean; promotions: number }> {
  const sig = await signature(admin);
  const { data: state } = await admin.from("level_sync_state").select("signature").maybeSingle();
  if (state?.signature === sig) return { skipped: true, promotions: 0 };

  const input = await loadInput(admin);
  const now = new Date().toISOString();
  const levels = computeLevels(input);
  const promotions = computePromotions(input);
  const elo = computeElo(input.parts, input.visible);

  await upsertAll(
    admin,
    "user_levels",
    [...levels].map(([user_id, l]) => ({ user_id, xp: l.xp, by_source: l.bySource, updated_at: now })),
    "user_id",
  );
  await upsertAll(
    admin,
    "user_skill",
    [...elo].map(([user_id, e]) => ({ user_id, rating: e.rating, games: e.games })),
    "user_id",
  );

  // Subidas: grava as novas/alteradas e tira as que deixaram de valer (partida rejeitada)
  const { data: stored } = await admin.from("level_promotions").select("user_id, tier, reached_at");
  const key = (p: { user_id: string; tier: number }) => `${p.user_id}:${p.tier}`;
  const next = new Map(promotions.map((p) => [key(p), p]));
  const old = new Map((stored ?? []).map((p) => [key(p), p]));
  const changed = promotions.filter((p) => {
    const o = old.get(key(p));
    return !o || Date.parse(o.reached_at) !== Date.parse(p.reached_at);
  });
  await upsertAll(admin, "level_promotions", changed, "user_id,tier");
  for (const o of old.values()) {
    if (next.has(key(o))) continue;
    const { error } = await admin.from("level_promotions").delete().eq("user_id", o.user_id).eq("tier", o.tier);
    if (error) throw error;
  }
  // O root não fica com linhas (ex.: alguém promovido a root depois)
  if (input.hidden.length) {
    await admin.from("user_levels").delete().in("user_id", input.hidden);
    await admin.from("user_skill").delete().in("user_id", input.hidden);
  }

  const { error } = await admin.from("level_sync_state").upsert({ id: true, signature: sig, synced_at: now });
  if (error) throw error;
  return { skipped: false, promotions: changed.filter((p) => !old.has(key(p))).length };
}
