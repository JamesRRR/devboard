"use client";

import { useState, useCallback } from "react";
import { ListTodo, Radio, RefreshCw, Plus, Tag } from "lucide-react";
import type { ParsedIssue, DashboardStats, GitHubLabel, RepoConfig } from "@/lib/types";
import { RepoSwitcher } from "./repo-switcher";
import { ThemeToggle } from "./theme-toggle";
import { TaskBoard } from "./task-board";
import { SessionPanel } from "./session-panel";
import { AddTaskModal } from "./add-task-modal";
import { AddLabelModal } from "./add-label-modal";

type Tab = "tasks" | "sessions";

interface DevboardProps {
  issues: ParsedIssue[];
  stats: DashboardStats;
  labels: GitHubLabel[];
  repos: RepoConfig[];
  activeRepo: string | null;
}

export function Devboard({ issues, stats, labels, repos, activeRepo }: DevboardProps) {
  const [activeTab, setActiveTab] = useState<Tab>("tasks");
  const [refreshing, setRefreshing] = useState(false);
  const [showAddTask, setShowAddTask] = useState(false);
  const [showAddLabel, setShowAddLabel] = useState(false);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await fetch("/api/refresh", { method: "POST" });
      window.location.reload();
    } catch {
      setRefreshing(false);
    }
  }, []);

  const handleSwitchRepo = useCallback(async (repoId: string) => {
    await fetch("/api/repos/active", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ repoId }),
    });
    window.location.reload();
  }, []);

  const handleAddRepo = useCallback(async (repoId: string) => {
    const res = await fetch("/api/repos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ repoId }),
    });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || "Failed to add repo");
    }
    window.location.reload();
  }, []);

  const handleRemoveRepo = useCallback(async (repoId: string) => {
    await fetch("/api/repos", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ repoId }),
    });
    window.location.reload();
  }, []);

  const handleCloseIssue = useCallback(async (number: number) => {
    await fetch(`/api/issues/${number}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ state: "closed" }),
    });
    window.location.reload();
  }, []);

  const handleStartWork = useCallback(async (issueNumber: number) => {
    const res = await fetch("/api/sessions/start", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ issueNumber }),
    });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || "Failed to start work");
    }
    window.location.reload();
  }, []);

  const handleFinishWork = useCallback(async (issueNumber: number, summary: string, shouldClose: boolean) => {
    const res = await fetch("/api/sessions/finish", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ issueNumber, summary, shouldClose }),
    });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || "Failed to finish work");
    }
    window.location.reload();
  }, []);

  const handleCreateIssue = useCallback(async (title: string, body: string, issueLabels: string[]) => {
    const res = await fetch("/api/issues", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, body, labels: issueLabels }),
    });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || "Failed to create issue");
    }
    return res.json();
  }, []);

  const handleCreateLabel = useCallback(async (name: string, color: string, description?: string) => {
    const res = await fetch("/api/labels", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, color, description }),
    });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || "Failed to create label");
    }
    window.location.reload();
  }, []);

  const openIssues = issues.filter((i) => i.raw.state === "open");
  const activeSessionCount = openIssues.filter((i) => i.isSessionActive).length;

  const tabs: { id: Tab; label: string; icon: typeof ListTodo }[] = [
    { id: "tasks", label: `Task Board (${openIssues.length})`, icon: ListTodo },
    { id: "sessions", label: `Sessions (${activeSessionCount})`, icon: Radio },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-4">
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">Devboard</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              {activeRepo
                ? `${stats.totalOpen} open issues`
                : "Add a repo to get started"}
            </p>
          </div>
          <RepoSwitcher
            repos={repos}
            activeRepo={activeRepo}
            onSwitch={handleSwitchRepo}
            onAdd={handleAddRepo}
            onRemove={handleRemoveRepo}
          />
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowAddLabel(true)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-md text-sm text-slate-500 hover:text-slate-700 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-700 transition-colors"
          >
            <Tag className="w-4 h-4" />
            Label
          </button>
          <button
            onClick={() => setShowAddTask(true)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-500 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Task
          </button>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center gap-2 px-3 py-1.5 rounded-md text-sm text-slate-500 hover:text-slate-700 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-700 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
          <ThemeToggle />
        </div>
      </div>

      {/* Tab Navigation */}
      {activeRepo && (
        <>
          <div className="flex gap-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-1 w-fit shadow-sm">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm transition-colors ${
                  activeTab === tab.id
                    ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300"
                    : "text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          {activeTab === "tasks" && (
            <TaskBoard
              issues={issues}
              stats={stats}
              labels={labels}
              onClose={handleCloseIssue}
              onStartWork={handleStartWork}
              onFinishWork={handleFinishWork}
            />
          )}
          {activeTab === "sessions" && (
            <SessionPanel
              issues={issues}
              onStartWork={handleStartWork}
              onFinishWork={handleFinishWork}
            />
          )}
        </>
      )}

      {/* Empty state */}
      {!activeRepo && (
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-12 text-center shadow-sm">
          <p className="text-slate-400 text-lg">No repository selected</p>
          <p className="text-slate-400 dark:text-slate-500 text-sm mt-1">
            Use the repo switcher above to add a GitHub repository
          </p>
        </div>
      )}

      <AddTaskModal
        open={showAddTask}
        onClose={() => setShowAddTask(false)}
        labels={labels}
        onSubmit={handleCreateIssue}
      />
      <AddLabelModal
        open={showAddLabel}
        onClose={() => setShowAddLabel(false)}
        onSubmit={handleCreateLabel}
      />
    </div>
  );
}
