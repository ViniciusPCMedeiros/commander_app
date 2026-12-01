"use client";

/* eslint-disable @next/next/no-img-element */
import { useOptimistic, useState, useTransition } from "react";
import { AlertTriangle, Crown, Loader2, PackageX, ScanLine } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { setCardProxy, setDeckCardsProxy } from "@/lib/actions/decks";
import type { DeckCardInfo } from "@/lib/deck-card-info";
import { deckCardKey as key, groupDeckCards } from "@/lib/deck-groups";
import { cn } from "@/lib/utils";
import type { DeckCard } from "@/lib/types";

const DECK_SIZE = 100;

/**
 * Lista do deck agrupada por tipo, com a imagem da carta sob o mouse ao lado (telas
 * largas). O dono alterna "proxy" por carta (com atualização otimista).
 */
export function DeckCardList({
  cards,
  info,
  rotatingIds,
  missingIds,
  canEdit,
}: {
  cards: DeckCard[];
  info: Record<string, DeckCardInfo>;
  rotatingIds: string[];
  missingIds: string[];
  canEdit: boolean;
}) {
  const [, startTransition] = useTransition();
  const [preview, setPreview] = useState<string | null>(null);
  const [optimistic, setOptimistic] = useOptimistic(
    cards,
    (state, update: { id: string; is_proxy: boolean }) =>
      state.map((c) => (c.id === update.id ? { ...c, is_proxy: update.is_proxy } : c)),
  );
  const rotating = new Set(rotatingIds);
  const missing = new Set(missingIds);

  const toggle = (card: DeckCard) =>
    startTransition(async () => {
      setOptimistic({ id: card.id, is_proxy: !card.is_proxy });
      const res = await setCardProxy(card.id, !card.is_proxy);
      if (res.error) toast.error(res.error);
    });

  const commanders = optimistic.filter((c) => c.is_commander);
  const groups = groupDeckCards(
    optimistic.filter((c) => !c.is_commander),
    info,
  );
  const total = optimistic.reduce((s, c) => s + c.quantity, 0);
  const proxyCount = optimistic.filter((c) => c.is_proxy).length;
  const previewUrl = preview ? info[key(preview)]?.image_url : null;

  const row = (c: DeckCard) => (
    <li
      key={c.id}
      onMouseEnter={() => setPreview(c.card_name)}
      className="flex items-center gap-2 rounded px-1 py-0.5 hover:bg-muted/40"
    >
      <span className="w-4 shrink-0 text-right text-muted-foreground tabular-nums">{c.quantity}</span>
      <span
        title={c.card_name}
        className={cn(
          "min-w-0 truncate",
          c.is_commander && "font-semibold text-amber-300",
          c.is_proxy && "text-muted-foreground",
        )}
      >
        {c.card_name}
      </span>
      {rotating.has(c.id) && !c.is_proxy && (
        <span title="Dividida com outro deck: confira se está neste">
          <AlertTriangle className="size-3.5 shrink-0 text-amber-400" aria-label="Rotacionada" />
        </span>
      )}
      {missing.has(c.id) && !c.is_proxy && (
        <span title="Não está na coleção do dono">
          <PackageX className="size-3.5 shrink-0 text-violet-300/70" aria-label="Fora da coleção" />
        </span>
      )}
      {canEdit && !c.is_commander ? (
        <button
          type="button"
          onClick={() => toggle(c)}
          aria-pressed={c.is_proxy}
          title={c.is_proxy ? "É proxy — clique para marcar como original" : "Marcar como proxy"}
          className={cn(
            "ml-auto shrink-0 rounded border px-1.5 py-px text-[10px] font-medium uppercase transition-colors",
            c.is_proxy
              ? "border-violet-500/50 bg-violet-500/15 text-violet-300"
              : "border-transparent text-muted-foreground/40 hover:border-border hover:text-muted-foreground",
          )}
        >
          proxy
        </button>
      ) : (
        c.is_proxy && (
          <span className="ml-auto shrink-0 rounded border border-violet-500/50 bg-violet-500/15 px-1.5 py-px text-[10px] font-medium text-violet-300 uppercase">
            proxy
          </span>
        )
      )}
    </li>
  );

  return (
    // overflow-visible: o overflow-hidden padrão do Card impede a pré-visualização (sticky) de acompanhar a rolagem
    <Card className="overflow-visible">
      <CardHeader>
        <CardTitle className="flex flex-wrap items-center gap-2">
          <span>Lista</span>
          <span
            className={cn(
              "rounded-full border px-2.5 py-0.5 text-sm tabular-nums",
              total === DECK_SIZE
                ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                : "border-amber-500/40 bg-amber-500/10 text-amber-300",
            )}
            title="Commander: 100 cartas contando o(s) comandante(s)"
          >
            {total}/{DECK_SIZE}
          </span>
          {proxyCount > 0 && (
            <span className="rounded-full border border-violet-500/40 bg-violet-500/10 px-2.5 py-0.5 text-sm text-violet-300 tabular-nums">
              {proxyCount} {proxyCount > 1 ? "proxies" : "proxy"}
            </span>
          )}
        </CardTitle>
        <CardDescription>
          {canEdit ? "Toque em “proxy” para marcar as cartas que não são originais. " : ""}
          <span className="hidden lg:inline">Passe o mouse numa carta para ver a imagem.</span>
        </CardDescription>
      </CardHeader>
      <CardContent>
        {cards.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nenhuma carta cadastrada ainda.</p>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[1fr_13rem]">
            <div className="min-w-0 columns-1 gap-6 text-sm md:columns-2 lg:columns-1 xl:columns-2">
              {commanders.length > 0 && (
                <section className="mb-3 break-inside-avoid">
                  <h3 className="mb-1 flex items-center gap-1.5 text-xs font-semibold tracking-wider text-primary uppercase">
                    <Crown className="size-3.5" /> Comandante{commanders.length > 1 && "s"}
                  </h3>
                  <ul>{commanders.map(row)}</ul>
                </section>
              )}
              {groups.map((g) => (
                <section key={g.label} className="mb-3 break-inside-avoid">
                  <h3 className="mb-1 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                    {g.label} ({g.cards.reduce((s, c) => s + c.quantity, 0)})
                  </h3>
                  <ul>{g.cards.map(row)}</ul>
                </section>
              ))}
            </div>

            {/* Pré-visualização da carta sob o mouse (só em telas largas) */}
            <div className="hidden lg:block">
              <div className="sticky top-20">
                {previewUrl ? (
                  <img
                    src={previewUrl}
                    alt={preview ?? ""}
                    className="w-full rounded-[4.5%/3.3%] shadow-xl shadow-black/50 ring-1 ring-white/10"
                  />
                ) : (
                  <div className="flex aspect-[488/680] items-center justify-center rounded-xl border border-dashed p-4 text-center text-xs text-muted-foreground">
                    Passe o mouse numa carta da lista
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/** Marca de uma vez como proxy as cartas que não estão na coleção do dono. */
export function MarkProxiesButton({ deckId, ids }: { deckId: string; ids: string[] }) {
  const [pending, startTransition] = useTransition();
  return (
    <Button
      size="sm"
      variant="outline"
      className="mt-2 border-violet-500/50"
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          const res = await setDeckCardsProxy(deckId, ids, true);
          if (res.error) toast.error(res.error);
          else toast.success(`${res.count} carta(s) marcada(s) como proxy`);
        })
      }
    >
      {pending ? <Loader2 className="animate-spin" /> : <ScanLine />}
      Marcar {ids.length === 1 ? "como proxy" : `as ${ids.length} como proxy`}
    </Button>
  );
}
