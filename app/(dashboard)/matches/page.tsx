import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MatchCard } from "@/components/match-card";
import { loadAchievements, unlocksByMatch } from "@/lib/achievements";
import { requireUser } from "@/lib/auth";
import { MATCH_SELECT } from "@/lib/newspaper";
import { isModerator, isRoot } from "@/lib/roles";
import type { MatchWithParticipants } from "@/lib/types";
import { ModerationActions } from "./moderation-actions";
import { PageHeader } from "@/components/page-header";

export const metadata: Metadata = { title: "Partidas" };

const PAGE_SIZE = 20;

export default async function MatchesPage(props: PageProps<"/matches">) {
  const { tab, page: pageParam } = await props.searchParams;
  const page = Math.max(1, Math.floor(Number(pageParam)) || 1);
  const { supabase, profile } = await requireUser();
  // Conquistas liberadas em cada partida (selinhos no card)
  const achievementsLoad = loadAchievements(supabase);
  const isAdmin = isModerator(profile.role);

  const [{ data: history, count: historyCount }, { data: queue }] = await Promise.all([
    supabase
      .from("matches")
      .select(MATCH_SELECT, { count: "exact" })
      .eq("status", "approved")
      .order("played_at", { ascending: false })
      .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1)
      .returns<MatchWithParticipants[]>(),
    supabase
      .from("matches")
      .select(MATCH_SELECT)
      .in("status", ["pending", "rejected"])
      .order("played_at", { ascending: false })
      .limit(100)
      .returns<MatchWithParticipants[]>(),
  ]);

  // Membros veem só as pendentes/rejeitadas que criaram ou em que jogaram
  const visibleQueue = (queue ?? []).filter(
    (m) =>
      isAdmin ||
      m.created_by === profile.id ||
      m.match_participants.some((p) => p.pilot_id === profile.id),
  );
  const pendingCount = visibleQueue.filter((m) => m.status === "pending").length;
  const pages = Math.max(1, Math.ceil((historyCount ?? 0) / PAGE_SIZE));

  const matchUnlocks = unlocksByMatch(await achievementsLoad);
  return (
    <div className="space-y-6">
      <PageHeader
        banner="partidas"
        eyebrow="Mesa de jogo"
        title="Partidas"
        description={
          isAdmin
            ? "Histórico validado e fila de moderação."
            : "Partidas registradas por membros entram como pendentes até um Admin aprovar."
        }
        actions={
          <Button asChild>
            <Link href="/matches/new">
              <Plus /> Registrar partida
            </Link>
          </Button>
        }
      />

      <Tabs defaultValue={tab === "queue" ? "queue" : "history"}>
        <TabsList>
          <TabsTrigger value="history">Histórico ({historyCount ?? 0})</TabsTrigger>
          <TabsTrigger value="queue" className="gap-2">
            {isAdmin ? "Fila de moderação" : "Minhas pendentes"}
            {pendingCount > 0 && <Badge className="h-5 min-w-5 px-1.5">{pendingCount}</Badge>}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="history" className="mt-4 space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {(history ?? []).length === 0 && <p className="text-sm text-muted-foreground">Nenhuma partida aprovada.</p>}
            {(history ?? []).map((m) => (
              <MatchCard
                key={m.id}
                match={m}
                achievements={matchUnlocks.get(m.id)}
                actions={isAdmin ? <ModerationActions matchId={m.id} status={m.status} canEdit={isRoot(profile.role)} /> : undefined}
              />
            ))}
          </div>
          {pages > 1 && (
            <nav aria-label="Páginas do histórico" className="flex items-center justify-center gap-3 text-sm">
              <Button asChild={page > 1} variant="outline" size="sm" disabled={page <= 1}>
                {page > 1 ? (
                  <Link href={`/matches?page=${page - 1}`}>
                    <ChevronLeft /> Mais recentes
                  </Link>
                ) : (
                  <span>
                    <ChevronLeft /> Mais recentes
                  </span>
                )}
              </Button>
              <span className="text-muted-foreground tabular-nums">
                Página {page} de {pages}
              </span>
              <Button asChild={page < pages} variant="outline" size="sm" disabled={page >= pages}>
                {page < pages ? (
                  <Link href={`/matches?page=${page + 1}`}>
                    Mais antigas <ChevronRight />
                  </Link>
                ) : (
                  <span>
                    Mais antigas <ChevronRight />
                  </span>
                )}
              </Button>
            </nav>
          )}
        </TabsContent>

        <TabsContent value="queue" className="mt-4 grid gap-4 md:grid-cols-2">
          {visibleQueue.length === 0 && <p className="text-sm text-muted-foreground">Nada aguardando moderação. 🎉</p>}
          {visibleQueue.map((m) => (
            <MatchCard
              key={m.id}
              match={m}
              actions={isAdmin ? <ModerationActions matchId={m.id} status={m.status} canEdit={isRoot(profile.role)} /> : undefined}
            />
          ))}
        </TabsContent>
      </Tabs>
    </div>
  );
}
