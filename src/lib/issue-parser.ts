import type { GitHubIssue, ParsedIssue, Priority, IssueType, DashboardStats } from "./types";

const PRIORITY_LABELS: Priority[] = ["P0-critical", "P1-high", "P2-medium", "P3-low"];
const TYPE_LABELS: IssueType[] = ["bug", "improvement", "feature"];
const SESSION_LABEL = "devboard-active";

export function parseIssue(issue: GitHubIssue): ParsedIssue {
  const labelNames = issue.labels.map((l) => l.name);

  let priority: Priority | null = null;
  for (const p of PRIORITY_LABELS) {
    if (labelNames.includes(p)) {
      priority = p;
      break;
    }
  }

  let type: IssueType | null = null;
  for (const t of TYPE_LABELS) {
    if (labelNames.includes(t)) {
      type = t;
      break;
    }
  }

  return {
    raw: issue,
    labelNames,
    priority,
    type,
    isSessionActive: labelNames.includes(SESSION_LABEL),
  };
}

export function parseIssues(issues: GitHubIssue[]): ParsedIssue[] {
  return issues.map(parseIssue);
}

export function computeStats(issues: ParsedIssue[]): DashboardStats {
  const byPriority: Record<Priority, number> = {
    "P0-critical": 0,
    "P1-high": 0,
    "P2-medium": 0,
    "P3-low": 0,
  };

  const byLabel: Record<string, number> = {};
  let activeSessions = 0;

  for (const issue of issues) {
    if (issue.priority) byPriority[issue.priority]++;
    if (issue.isSessionActive) activeSessions++;
    for (const label of issue.labelNames) {
      byLabel[label] = (byLabel[label] || 0) + 1;
    }
  }

  return {
    totalOpen: issues.length,
    byPriority,
    activeSessions,
    byLabel,
  };
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);
}
