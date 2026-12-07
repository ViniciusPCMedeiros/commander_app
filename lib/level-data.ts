import { cache } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  ELO_CALIBRATION_GAMES,
  ELO_START,
  tierOf,
  type Elo,
  type Level,
  type Promotion,
  type XpSource,
} from "@/lib/level";
import type { LevelMap } from "@/lib/level-tiers";
import { fetchAll } from "@/lib/supabase/fetch-all";
import { createClient } from "@/lib/supabase/server";

const SOURCES: XpSource[] = ["partidas", "vitorias", "abates", "conquistas", "temporadas", "contratos", "decks"];

/**
 * Nível (XP/faixa) e habilidade (Elo) de todo mundo, já calculados e gravados pela
 * sincronização (lib/level-sync.ts). O Elo só vem para o root (RLS). Quem ainda não
 * foi calculado (conta nova) aparece com zero.
 */
export async function loadLevels(supabase: SupabaseClient) {
  const [{ data: users }, { data: rows }, { data: skill }] = await Promise.all([
    supabase.from("users").select("id, role"),
    supabase.from("user_levels").select("user_id, xp, by_source"),
    supabase.from("user_skill").select("user_id, rating, games"),
  ]);
  const stored = new Map((rows ?? []).map((r) => [r.user_id as string, r]));
  const levels = new Map<string, Level>();
  for (const u of users ?? []) {
    if (u.role === "root") continue;
    const r = stored.get(u.id);
    const raw = (r?.by_source ?? {}) as Partial<Record<XpSource, number>>;
    const bySource = Object.fromEntries(SOURCES.map((k) => [k, raw[k] ?? 0])) as Record<XpSource, number>;
    const xp = r?.xp ?? 0;
    levels.set(u.id, { xp, bySource, tier: tierOf(xp) });
  }
  const elo = new Map<string, Elo>(
    (skill ?? []).map((s) => [
      s.user_id as string,
      { rating: s.rating ?? ELO_START, games: s.games, calibrating: s.games < ELO_CALIBRATION_GAMES },
    ]),
  );
  return { levels, elo };
}

/** Faixa e divisão de cada pessoa, no formato do LevelsProvider ([faixa, divisão]). */
export function levelMapOf(levels: Map<string, Level>): LevelMap {
  return Object.fromEntries([...levels].map(([id, l]) => [id, [l.tier.index, l.tier.division]]));
}

/** loadLevels com o cliente da sessão, uma vez por requisição (layout e página dividem o resultado). */
export const getLevels = cache(async () => loadLevels(await createClient()));

/** Subidas de faixa (Histórico e linha do tempo do perfil), opcionalmente de uma pessoa. */
export async function loadPromotions(supabase: SupabaseClient, userId?: string): Promise<Promotion[]> {
  return fetchAll<Promotion>((from, to) => {
    let q = supabase.from("level_promotions").select("user_id, tier, reached_at");
    if (userId) q = q.eq("user_id", userId);
    return q.order("reached_at").order("user_id").order("tier").range(from, to);
  });
}
