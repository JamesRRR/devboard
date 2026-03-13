export interface RepoConfig {
  id: string; // "owner/name"
  displayName: string;
  url: string;
  addedAt: string;
}

export interface DevboardConfig {
  repos: RepoConfig[];
  activeRepo: string | null;
}

export interface GitHubLabel {
  name: string;
  color: string;
  description?: string;
}

export interface GitHubIssue {
  number: number;
  title: string;
  body: string;
  state: string;
  labels: GitHubLabel[];
  assignees: { login: string }[];
  createdAt: string;
  updatedAt: string;
  url: string;
}

export type Priority = "P0-critical" | "P1-high" | "P2-medium" | "P3-low";
export type IssueType = "bug" | "improvement" | "feature";

export interface ParsedIssue {
  raw: GitHubIssue;
  labelNames: string[];
  priority: Priority | null;
  type: IssueType | null;
  isSessionActive: boolean;
}

export interface Filters {
  status: "open" | "closed" | "all";
  labels: string[];
  assignee: string;
  search: string;
}

export interface DashboardStats {
  totalOpen: number;
  byPriority: Record<Priority, number>;
  activeSessions: number;
  byLabel: Record<string, number>;
}
