import { ELIMINATION_REASONS, eliminationKind } from "@/lib/elimination";

/**
 * Pontuação do ranking: participação (todos da mesa) + vitória (vale mais em mesa
 * grande) + abates de quem NÃO venceu (valor pelo tipo de eliminação, em
 * ELIMINATION_REASONS). O vencedor não soma pontos por abate, para evitar bola de
 * neve, mas os abates dele continuam contando nas estatísticas. Morrer por efeito
 * próprio tira 1 ponto. Tudo é recalculado a partir do histórico.
 */
export const PARTICIPATION_POINTS = 0.5;
/** A partir de quantos jogadores a mesa vale a vitória maior. */
export const BIG_TABLE = 5;
export const WIN_POINTS = 4;
export const BIG_TABLE_WIN_POINTS = 5;

/** Pontos da vitória conforme o tamanho da mesa. */
export const winPoints = (tableSize: number) => (tableSize >= BIG_TABLE ? BIG_TABLE_WIN_POINTS : WIN_POINTS);

/** Resumo da regra em texto corrido (prompts da IA). */
export const SCORING_SUMMARY = `participação +${PARTICIPATION_POINTS} para todos da mesa; vitória +${WIN_POINTS} (mesa de até ${BIG_TABLE - 1}) ou +${BIG_TABLE_WIN_POINTS} (${BIG_TABLE}+ jogadores); abate de 0 a +2 conforme o tipo, só para quem não venceu (combo conta como abate, mas não pontua); morrer por efeito próprio −1`;

const reason = (value: string | null | undefined) => ELIMINATION_REASONS.find((r) => r.value === value);

/** Abate: eliminação causada por um oponente — conta como abate mesmo valendo 0 ponto (combo). */
export const isKill = (value: string | null | undefined) => reason(value)?.kind === "opponent";

/** Pontos que um abate dá para quem eliminou (0 se o motivo não for causado por oponente). */
export const killPoints = (value: string | null | undefined) => {
  const r = reason(value);
  return r?.kind === "opponent" ? r.points : 0;
};

/** Penalidade (negativa) para quem morreu por efeito próprio; 0 nos demais casos. */
export const selfPenalty = (value: string | null | undefined) => {
  const r = reason(value);
  return r?.kind === "self" ? r.points : 0;
};

export interface ScoredParticipant {
  pilot_id: string;
  is_winner: boolean;
  elimination_reason: string | null;
  eliminated_by: string | null;
}

export interface MatchScore {
  points: number;
  kills: number;
  /** Abates por motivo ("Dano de Comandante": 2, …). */
  killsByReason: Record<string, number>;
  selfDeath: boolean;
}

/** Pontos de cada jogador numa partida (chave: pilot_id); `participants` é a mesa inteira. */
export function scoreMatch(participants: ScoredParticipant[]): Map<string, MatchScore> {
  const scores = new Map<string, MatchScore>();
  const win = winPoints(participants.length);
  const winners = new Set(participants.filter((p) => p.is_winner).map((p) => p.pilot_id));
  for (const p of participants) {
    const self = selfPenalty(p.elimination_reason);
    scores.set(p.pilot_id, {
      points: PARTICIPATION_POINTS + (p.is_winner ? win : 0) + self,
      kills: 0,
      killsByReason: {},
      selfDeath: eliminationKind(p.elimination_reason) === "self",
    });
  }
  for (const victim of participants) {
    if (!victim.eliminated_by || victim.is_winner) continue;
    const killer = scores.get(victim.eliminated_by);
    if (!killer || !isKill(victim.elimination_reason)) continue;
    // O abate sempre conta; os pontos dele, só para quem não venceu a partida
    if (!winners.has(victim.eliminated_by)) killer.points += killPoints(victim.elimination_reason);
    killer.kills++;
    killer.killsByReason[victim.elimination_reason!] = (killer.killsByReason[victim.elimination_reason!] ?? 0) + 1;
  }
  return scores;
}

/** Linhas da explicação "Como funciona a pontuação". */
export const SCORING_RULES: { label: string; points: number; who: string }[] = [
  { label: "Participação", points: PARTICIPATION_POINTS, who: "todos da mesa" },
  { label: `Vitória em mesa de até ${BIG_TABLE - 1}`, points: WIN_POINTS, who: "vencedor" },
  { label: `Vitória em mesão (${BIG_TABLE}+)`, points: BIG_TABLE_WIN_POINTS, who: "vencedor" },
  ...ELIMINATION_REASONS.filter((r) => r.kind === "opponent")
    .sort((a, b) => b.points - a.points)
    .map((r) => ({
      label: `Eliminar por ${r.value.replace(" (grimório vazio)", "")}`,
      points: r.points,
      who: "quem eliminou, se não venceu",
    })),
  ...ELIMINATION_REASONS.filter((r) => r.kind === "self" && r.points !== 0).map((r) => ({
    label: `Morrer por ${r.value}`,
    points: r.points,
    who: "quem morreu",
  })),
];
