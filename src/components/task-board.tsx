"use client";

import { useState, useMemo } from "react";
import type { ParsedIssue, DashboardStats, Filters, GitHubLabel } from "@/lib/types";
import { StatsBar } from "./stats-bar";
import { FilterBar } from "./filter-bar";
import { IssueCard } from "./issue-card";

interface TaskBoardProps {
  issues: ParsedIssue[];
  stats: DashboardStats;
  labels: GitHubLabel[];
  onClose: (number: number) => Promise<void>;
  onStartWork: (number: number) => Promise<void>;
  onFinishWork: (number: number, summary: string, shouldClose: boolean) => Promise<void>;
}

export function TaskBoard({ issues, stats, labels, onClose, onStartWork, onFinishWork }: TaskBoardProps) {
  const [filters, setFilters] = useState<Filters>({
    status: "open",
    labels: [],
    assignee: "",
    search: "",
  });

  const assignees = useMemo(() => {
    const set = new Set<string>();
    for (const issue of issues) {
      for (const a of issue.raw.assignees) set.add(a.login);
    }
    return Array.from(set).sort();
  }, [issues]);

  const filtered = useMemo(() => {
    return issues.filter((issue) => {
      if (filters.status !== "all" && issue.raw.state !== filters.status) return false;
      if (filters.labels.length > 0 && !filters.labels.some((l) => issue.labelNames.includes(l))) return false;
      if (filters.assignee && !issue.raw.assignees.some((a) => a.login === filters.assignee)) return false;
      if (filters.search) {
        const q = filters.search.toLowerCase();
        if (
          !issue.raw.title.toLowerCase().includes(q) &&
          !issue.raw.number.toString().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [issues, filters]);

  return (
    <div className="space-y-4">
      <StatsBar stats={stats} />
      <FilterBar filters={filters} onChange={setFilters} labels={labels} assignees={assignees} />

      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-600 dark:text-slate-400">
          Issues ({filtered.length})
        </h2>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm rounded-lg p-8 text-center">
          <p className="text-slate-400">No issues match the current filters</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filtered.map((issue) => (
            <IssueCard
              key={issue.raw.number}
              issue={issue}
              onClose={onClose}
              onStartWork={onStartWork}
              onFinishWork={onFinishWork}
            />
          ))}
        </div>
      )}
    </div>
  );
}
