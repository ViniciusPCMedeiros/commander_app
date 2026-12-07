import { FanContentNotice } from "@/components/fan-content-notice";
import { Navbar } from "@/components/navbar";
import { logout } from "@/lib/actions/auth";
import { AIIssuesBanner } from "@/components/ai-issues-banner";
import { LevelsProvider } from "@/components/player-level";
import { loadAIIssues } from "@/lib/ai-issues";
import { requireUser } from "@/lib/auth";
import { getLevels, levelMapOf } from "@/lib/level-data";
import { isRoot } from "@/lib/roles";
import { createAdminClient } from "@/lib/supabase/server";

export default async function DashboardLayout({ children }: LayoutProps<"/">) {
  const { profile } = await requireUser();
  // Aviso de falha da IA na rotina semanal: só para o root
  const [aiIssues, { levels }] = await Promise.all([
    isRoot(profile.role) ? loadAIIssues(createAdminClient()) : null,
    getLevels(),
  ]);

  return (
    <>
      <Navbar profile={profile} logoutAction={logout} />
      {aiIssues && <AIIssuesBanner issues={aiIssues} />}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6">
        <LevelsProvider levels={levelMapOf(levels)}>{children}</LevelsProvider>
      </main>
      <FanContentNotice changelogLink />
    </>
  );
}
