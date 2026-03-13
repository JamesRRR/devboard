"use client";

import { Radio, User, GitBranch, Play, Square } from "lucide-react";
import type { ParsedIssue } from "@/lib/types";
import { useState } from "react";

interface SessionPanelProps {
  issues: ParsedIssue[];
  onStartWork: (number: number) => Promise<void>;
  onFinishWork: (number: number, summary: string, shouldClose: boolean) => Promise<void>;
}

export function SessionPanel({ issues, onStartWork, onFinishWork }: SessionPanelProps) {
  const activeSessions = issues.filter(
    (i) => i.raw.state === "open" && i.isSessionActive
  );
  const unassigned = issues.filter(
    (i) => i.raw.state === "open" && !i.isSessionActive && i.raw.assignees.length === 0
  );

  return (
    <div className="space-y-4">
      {/* Active Sessions */}
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden shadow-sm">
        <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-700 flex items-center gap-2">
          <Radio className="w-4 h-4 text-green-500 animate-pulse" />
          <h2 className="text-sm font-semibold text-slate-600 dark:text-slate-400">
            Active Sessions ({activeSessions.length})
          </h2>
        </div>
        {activeSessions.length === 0 ? (
          <div className="p-4 text-sm text-slate-400">No active sessions</div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-700">
            {activeSessions.map((issue) => (
              <ActiveSessionRow key={issue.raw.number} issue={issue} onFinishWork={onFinishWork} />
            ))}
          </div>
        )}
      </div>

      {/* Unassigned Issues */}
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden shadow-sm">
        <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-700">
          <h2 className="text-sm font-semibold text-slate-600 dark:text-slate-400">
            Ready to Pick Up ({unassigned.length})
          </h2>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">Unassigned open issues</p>
        </div>
        {unassigned.length === 0 ? (
          <div className="p-4 text-sm text-slate-400">All issues are assigned</div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-700">
            {unassigned.slice(0, 15).map((issue) => (
              <UnassignedRow key={issue.raw.number} issue={issue} onStartWork={onStartWork} />
            ))}
            {unassigned.length > 15 && (
              <div className="px-4 py-2 text-xs text-slate-400">
                + {unassigned.length - 15} more
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function ActiveSessionRow({
  issue,
  onFinishWork,
}: {
  issue: ParsedIssue;
  onFinishWork: (number: number, summary: string, shouldClose: boolean) => Promise<void>;
}) {
  const [showFinish, setShowFinish] = useState(false);
  const [summary, setSummary] = useState("");
  const [shouldClose, setShouldClose] = useState(true);
  const [pending, setPending] = useState(false);

  const handleFinish = async () => {
    setPending(true);
    try {
      await onFinishWork(issue.raw.number, summary, shouldClose);
      setShowFinish(false);
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="px-4 py-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-slate-400 text-xs">#{issue.raw.number}</span>
          <span className="text-sm text-slate-700 dark:text-slate-200 truncate">{issue.raw.title}</span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => setShowFinish(!showFinish)}
            disabled={pending}
            className="flex items-center gap-1 px-2 py-1 text-xs font-medium text-red-600 bg-red-50 rounded-md hover:bg-red-100 dark:text-red-400 dark:bg-red-950 dark:hover:bg-red-900 disabled:opacity-50"
          >
            <Square className="w-3 h-3" />
            Finish
          </button>
          <a
            href={issue.raw.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
          >
            View
          </a>
        </div>
      </div>
      <div className="flex items-center gap-3 mt-1 text-xs text-slate-400">
        {issue.raw.assignees.length > 0 && (
          <span className="flex items-center gap-1">
            <User className="w-3 h-3" />
            {issue.raw.assignees[0].login}
          </span>
        )}
        <span className="flex items-center gap-1">
          <GitBranch className="w-3 h-3" />
          issue-{issue.raw.number}
        </span>
      </div>

      {showFinish && (
        <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-700 space-y-2">
          <textarea
            placeholder="Summary of work done..."
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            rows={2}
            className="w-full px-2.5 py-1.5 text-sm border border-slate-200 dark:border-slate-600 rounded-md text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-700 placeholder-slate-400 focus:outline-none focus:border-indigo-400 resize-none"
          />
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <input
                type="checkbox"
                checked={shouldClose}
                onChange={(e) => setShouldClose(e.target.checked)}
                className="rounded border-slate-300"
              />
              Close issue
            </label>
            <button
              onClick={handleFinish}
              disabled={pending}
              className="px-2.5 py-1 text-xs font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-500 disabled:opacity-50"
            >
              {pending ? "Finishing..." : "Confirm Finish"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function UnassignedRow({
  issue,
  onStartWork,
}: {
  issue: ParsedIssue;
  onStartWork: (number: number) => Promise<void>;
}) {
  const [pending, setPending] = useState(false);

  const handleStart = async () => {
    setPending(true);
    try {
      await onStartWork(issue.raw.number);
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="px-4 py-2.5 flex items-center justify-between">
      <div className="flex items-center gap-2 min-w-0">
        <span className="text-slate-400 text-xs shrink-0">#{issue.raw.number}</span>
        <span className="text-sm text-slate-700 dark:text-slate-200 truncate">{issue.raw.title}</span>
      </div>
      <div className="flex items-center gap-2 shrink-0 ml-2">
        {issue.priority && (
          <span className="text-xs text-slate-400">
            {issue.priority.split("-")[0]}
          </span>
        )}
        <button
          onClick={handleStart}
          disabled={pending}
          className="flex items-center gap-1 px-2 py-1 text-xs font-medium text-indigo-600 bg-indigo-50 rounded-md hover:bg-indigo-100 dark:text-indigo-400 dark:bg-indigo-950 dark:hover:bg-indigo-900 disabled:opacity-50"
        >
          <Play className="w-3 h-3" />
          Start
        </button>
      </div>
    </div>
  );
}
