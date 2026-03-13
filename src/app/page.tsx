import { readConfig } from "@/lib/config";
import { fetchIssues, fetchLabels } from "@/lib/github";
import { parseIssues, computeStats } from "@/lib/issue-parser";
import { Devboard } from "@/components/devboard";

export const dynamic = "force-dynamic";

export default async function Home() {
  const config = await readConfig();
  const activeRepo = config.activeRepo;

  let issues: any[] = [];
  let labels: any[] = [];

  if (activeRepo) {
    try {
      const [openIssues, closedIssues, repoLabels] = await Promise.all([
        fetchIssues(activeRepo, "open"),
        fetchIssues(activeRepo, "closed", 1),
        fetchLabels(activeRepo),
      ]);
      issues = [...openIssues, ...closedIssues];
      labels = repoLabels;
    } catch (e) {
      console.error("Failed to fetch data:", e);
    }
  }

  const parsed = parseIssues(issues);
  const openParsed = parsed.filter((i) => i.raw.state === "open");
  const stats = computeStats(openParsed);

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Devboard
        issues={parsed}
        stats={stats}
        labels={labels}
        repos={config.repos}
        activeRepo={activeRepo}
      />
    </main>
  );
}
