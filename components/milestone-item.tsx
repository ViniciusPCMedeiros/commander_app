import Link from "next/link";
import { PlayerLevel } from "@/components/player-level";
import { Award, CalendarRange, Flag, Repeat, Sparkles, Swords, Trophy, UserPlus } from "lucide-react";
import { TIERS } from "@/lib/level-tiers";
import { themeColor } from "@/lib/seasons";
import { AchievementChip, AchievementIcon } from "@/components/achievement-badge";
import { ACHIEVEMENT_BY_ID } from "@/lib/achievements";
import { Badge } from "@/components/ui/badge";
import { commanderLabel, formatDate } from "@/lib/format";
import type { MilestoneEvent, MilestoneKind } from "@/lib/milestones";
import { cn } from "@/lib/utils";

const STYLE: Record<MilestoneKind, { icon: typeof UserPlus; className: string }> = {
  joined: { icon: UserPlus, className: "bg-sky-500/15 text-sky-300 ring-sky-500/30" },
  first_match: { icon: Swords, className: "bg-zinc-500/15 text-zinc-200 ring-zinc-500/30" },
  first_win: { icon: Trophy, className: "bg-amber-500/15 text-amber-300 ring-amber-500/30" },
  release: { icon: Sparkles, className: "bg-primary/15 text-primary ring-primary/40" },
  achievement: { icon: Award, className: "" },
  season: { icon: CalendarRange, className: "" },
  level: { icon: Sparkles, className: "" },
};

/** Frase de cada subida de faixa (índice em TIERS; a faixa inicial não tem). */
const PROMOTION_TEXT: Record<number, string> = {
  1: "conjurou a primeira magia: agora é Conjurador",
  2: "desvendou os segredos arcanos: agora é Arcano",
  3: "entrou para o círculo dos Arquimagos",
};

/** Um marco na linha do tempo. `showName=false` no perfil, onde o jogador já é conhecido. */
export function MilestoneItem({ event, showName = true }: { event: MilestoneEvent; showName?: boolean }) {
  const { icon: Icon, className } = STYLE[event.wonFirst ? "first_win" : event.kind];
  const who = showName ? (
    <>
      <Link href={`/players/${event.userId}`} className="font-semibold hover:underline">
        {event.name}
      </Link>{" "}
      <PlayerLevel id={event.userId} className="align-middle" />
    </>
  ) : null;
  const deck = event.commander && (
    <>
      {" "}
      com{" "}
      {event.deckId ? (
        <Link href={`/decks/${event.deckId}`} className="font-medium hover:underline">
          {commanderLabel(event.commander)}
        </Link>
      ) : (
        <span className="font-medium">{commanderLabel(event.commander)}</span>
      )}
    </>
  );

  const achievement = event.achievementId ? ACHIEVEMENT_BY_ID.get(event.achievementId) : undefined;
  const tier = event.kind === "level" && event.tier !== undefined ? TIERS[event.tier] : undefined;
  // Planinauta (topo): destaque próprio
  const spark = event.kind === "level" && event.tier === TIERS.length - 1;
  const season = event.season;
  const seasonColor = season ? themeColor(season.color) : null;
  const names = (list: { id: string; name: string }[]) =>
    list.map((p, i) => (
      <span key={p.id}>
        {i > 0 && ", "}
        <Link href={`/players/${p.id}`} className="font-semibold hover:underline">
          {p.name}
        </Link>{" "}
        <PlayerLevel id={p.id} className="align-middle" />
      </span>
    ));

  return (
    <li className="relative flex gap-3 pb-6 last:pb-0">
      {season && seasonColor ? (
        <span
          className={cn(
            "relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full ring-1",
            seasonColor.bg,
            seasonColor.text,
            seasonColor.ring,
          )}
        >
          {season.phase === "start" ? <CalendarRange className="size-4" /> : <Flag className="size-4" />}
        </span>
      ) : achievement ? (
        <AchievementIcon achievement={achievement} className="relative z-10 size-8 ring-1" />
      ) : tier ? (
        <span
          className={cn(
            "relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full bg-muted ring-1 ring-current/30",
            tier.color,
            spark && "bg-orange-500/15 shadow-[0_0_14px] shadow-orange-500/50 ring-orange-400/60",
          )}
        >
          <tier.icon className="size-4" />
        </span>
      ) : (
        <span
          className={cn(
            "relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full ring-1",
            className,
          )}
        >
          <Icon className="size-4" />
        </span>
      )}
      <div
        className={cn(
          "min-w-0 flex-1 pt-1 text-sm",
          spark && "-mt-1 rounded-lg bg-orange-500/10 px-3 py-2 ring-1 ring-orange-500/30",
        )}
      >
        <p>
          {event.release && (
            <>
              <Link
                href={`/changelog#v${event.release.version}`}
                className="font-semibold text-primary hover:underline"
              >
                Mesão v{event.release.version}
              </Link>{" "}
              — {event.release.title}
            </>
          )}
          {season && (
            <>
              <Link
                href={`/seasons?t=${season.number}`}
                className={cn("font-semibold hover:underline", seasonColor?.text)}
              >
                {season.phase === "start" ? "Começou" : "Terminou"} a Temporada {season.number} — {season.name}
              </Link>
              {season.phase === "end" && (
                <span className="block text-muted-foreground">
                  {season.coroa.length ? <>Coroa: {names(season.coroa)}</> : "Sem Coroa"}
                  {season.lenda.length > 0 && <> · Lenda: {names(season.lenda)}</>}
                </span>
              )}
            </>
          )}
          {achievement && (
            <>
              {who ?? "Liberou"}
              {who && " liberou"} a conquista <AchievementChip achievement={achievement} />
            </>
          )}
          {tier &&
            (spark ? (
              <span className="text-orange-200">
                <span className="font-display font-bold text-orange-300">
                  ✦ A centelha {who ? <>de {who}</> : null} se acendeu!
                </span>{" "}
                Agora é <span className={cn("font-semibold", tier.color)}>Planinauta</span> e caminha entre os planos.
              </span>
            ) : (
              <>
                {who ?? PROMOTION_TEXT[event.tier!].replace(/^./, (c) => c.toUpperCase())}
                {who && ` ${PROMOTION_TEXT[event.tier!]}`}.
              </>
            ))}
          {event.kind === "joined" && (
            <>
              {who ?? "Entrou"}
              {who && " entrou"} no grupo
            </>
          )}
          {event.kind === "first_match" && (
            <>
              {who ? <>Primeira partida de {who}</> : "Primeira partida"}
              {deck}
              {event.wonFirst && <span className="text-amber-300"> — e já venceu! 🏆</span>}
            </>
          )}
          {event.kind === "first_win" && (
            <>
              {who ? <>Primeira vitória de {who}</> : "Primeira vitória"}
              {deck} 🏆
            </>
          )}
        </p>
        <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          {formatDate(event.at)}
          {event.release && (
            <Link href={`/changelog#v${event.release.version}`} className="hover:text-foreground">
              {event.release.changes} novidade{event.release.changes === 1 ? "" : "s"} →
            </Link>
          )}
          {event.borrowed && (
            <Badge variant="outline" className="gap-1 text-[10px]">
              <Repeat className="size-3" /> deck emprestado
            </Badge>
          )}
        </div>
      </div>
    </li>
  );
}

/** Lista com a linha vertical ligando os marcos. */
export function MilestoneList({ children }: { children: React.ReactNode }) {
  return (
    <ol className="relative before:absolute before:top-2 before:bottom-2 before:left-4 before:w-px before:-translate-x-1/2 before:bg-border">
      {children}
    </ol>
  );
}
