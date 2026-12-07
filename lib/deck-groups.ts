import type { DeckCardInfo } from "@/lib/deck-card-info";
import type { DeckCard } from "@/lib/types";

/** Ordem dos grupos (como no Moxfield): o primeiro tipo que bater na face frontal decide. */
const GROUPS = [
  { type: "Creature", label: "Criaturas" },
  { type: "Planeswalker", label: "Planeswalkers" },
  { type: "Battle", label: "Batalhas" },
  { type: "Instant", label: "Instantâneas" },
  { type: "Sorcery", label: "Feitiços" },
  { type: "Artifact", label: "Artefatos" },
  { type: "Enchantment", label: "Encantamentos" },
  { type: "Land", label: "Terrenos" },
] as const;

/** Chave de uma carta (face frontal, minúsculas), a mesma do info de loadDeckCardInfo. */
export const deckCardKey = (name: string) => name.split(" // ")[0].trim().toLowerCase();

/** Separa as cartas (sem os comandantes) por tipo; dentro do grupo, por custo e nome. */
export function groupDeckCards(cards: DeckCard[], info: Record<string, DeckCardInfo>) {
  const byGroup = new Map<string, DeckCard[]>();
  for (const c of cards) {
    const type = (info[deckCardKey(c.card_name)]?.type_line ?? "").split(" // ")[0];
    const label = GROUPS.find((g) => type.includes(g.type))?.label ?? "Outras";
    byGroup.set(label, [...(byGroup.get(label) ?? []), c]);
  }
  const cmc = (c: DeckCard) => info[deckCardKey(c.card_name)]?.cmc ?? 0;
  return [...GROUPS.map((g) => g.label), "Outras"]
    .filter((label) => byGroup.has(label))
    .map((label) => ({
      label,
      cards: byGroup.get(label)!.sort((a, b) => cmc(a) - cmc(b) || a.card_name.localeCompare(b.card_name)),
    }));
}
