"use client";

import { useState } from "react";
import { ExternalLink, Radio, X, Loader2, Play, Square } from "lucide-react";
import type { ParsedIssue } from "@/lib/types";

interface IssueCardProps {
  issue: ParsedIssue;
  onClose: (number: number) => Promise<void>;
  onStartWork: (number: number) => Promise<void>;
  onFinishWork: (number: number, summary: string, shouldClose: boolean) => Promise<void>;
}

const PRIORITY_COLORS: Record<string, string> = {
  "P0-critical": "bg-red-100 text-red-700 border-red-200 dark:bg-red-950 dark:text-red-400 dark:border-red-800",
  "P1-high": "bg-orange-100 text-orange-700 border-orange-200 dark:bg-orange-950 dark:text-orange-400 dark:border-orange-800",
  "P2-medium": "bg-yellow-100 text-yellow-700 border-yellow-200 dark:bg-yellow-950 dark:text-yellow-400 dark:border-yellow-800",
  "P3-low": "bg-green-100 text-green-700 border-green-200 dark:bg-green-950 dark:text-green-400 dark:border-green-800",
};

const TYPE_COLORS: Record<string, string> = {
  bug: "bg-red-100 text-red-600 dark:bg-red-950 dark:text-red-400",
  improvement: "bg-cyan-100 text-cyan-700 dark:bg-cyan-950 dark:text-cyan-400",
  feature: "bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-400",
};

export function IssueCard({ issue, onClose, onStartWork, onFinishWork }: IssueCardProps) {
  const [pending, setPending] = useState(false);
  const [showFinish, setShowFinish] = useState(false);
  const [summary, setSummary] = useState("");
  const [shouldClose, setShouldClose] = useState(true);

  const priorityClass = issue.priority ? PRIORITY_COLORS[issue.priority] : "";
  const typeClass = issue.type ? TYPE_COLORS[issue.type] : "";
  const isOpen = issue.raw.state === "open";

  const handleClose = async () => {
    setPending(true);
    try {
      await onClose(issue.raw.number);
    } finally {
      setPending(false);
    }
  };

  const handleStart = async () => {
    setPending(true);
    try {
      await onStartWork(issue.raw.number);
    } finally {
      setPending(false);
    }
  };

  const handleFinish = async () => {
    setPending(true);
    try {
      await onFinishWork(issue.raw.number, summary, shouldClose);
      setShowFinish(false);
      setSummary("");
    } finally {
      setPending(false);
    }
  };

  return (
    <div className={`bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm rounded-lg p-4 hover:border-slate-300 dark:hover:border-slate-600 transition-colors ${pending ? "opacity-50" : ""}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-slate-400 text-sm">#{issue.raw.number}</span>
            {issue.isSessionActive && (
              <span className="flex items-center gap-1 text-xs text-green-600 font-medium">
                <Radio className="w-3 h-3 animate-pulse" />
                Active
              </span>
            )}
          </div>
          <h3 className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">{issue.raw.title}</h3>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {isOpen && !issue.isSessionActive && (
            <button
              onClick={handleClose}
              disabled={pending}
              className="text-slate-400 hover:text-red-500 dark:text-slate-500 dark:hover:text-red-400 disabled:opacity-50"
              title="Close issue"
            >
              {pending ? <Loader2 className="w-4 h-4 animate-spin" /> : <X className="w-4 h-4" />}
            </button>
          )}
          <a
            href={issue.raw.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300"
          >
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>

      {/* Labels */}
      <div className="flex flex-wrap gap-1.5 mt-3">
        {issue.priority && (
          <span className={`text-xs px-2 py-0.5 rounded-full border ${priorityClass}`}>
            {issue.priority.replace("-", " ")}
          </span>
        )}
        {issue.type && (
          <span className={`text-xs px-2 py-0.5 rounded-full ${typeClass}`}>
            {issue.type}
          </span>
        )}
        {issue.labelNames
          .filter((l) => !["P0-critical", "P1-high", "P2-medium", "P3-low", "bug", "improvement", "feature", "devboard-active"].includes(l))
          .map((label) => (
            <span key={label} className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-400">
              {label}
            </span>
          ))}
      </div>

      {/* Footer + Actions */}
      <div className="flex items-center justify-between mt-3">
        <div className="text-xs text-slate-400">
          <span>
            {issue.raw.assignees.length > 0
              ? issue.raw.assignees.map((a) => a.login).join(", ")
              : "Unassigned"}
          </span>
          <span className="mx-1.5">·</span>
          <span>{new Date(issue.raw.updatedAt).toLocaleDateString()}</span>
        </div>

        {isOpen && (
          <div className="flex items-center gap-1.5">
            {issue.isSessionActive ? (
              <button
                onClick={() => setShowFinish(!showFinish)}
                disabled={pending}
                className="flex items-center gap-1 px-2 py-1 text-xs font-medium text-red-600 bg-red-50 rounded-md hover:bg-red-100 dark:text-red-400 dark:bg-red-950 dark:hover:bg-red-900 disabled:opacity-50"
              >
                <Square className="w-3 h-3" />
                Finish
              </button>
            ) : (
              <button
                onClick={handleStart}
                disabled={pending}
                className="flex items-center gap-1 px-2 py-1 text-xs font-medium text-indigo-600 bg-indigo-50 rounded-md hover:bg-indigo-100 dark:text-indigo-400 dark:bg-indigo-950 dark:hover:bg-indigo-900 disabled:opacity-50"
              >
                <Play className="w-3 h-3" />
                Start Work
              </button>
            )}
          </div>
        )}
      </div>

      {/* Finish work form */}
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
            <div className="flex gap-1.5">
              <button
                onClick={() => setShowFinish(false)}
                className="px-2 py-1 text-xs text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
              >
                Cancel
              </button>
              <button
                onClick={handleFinish}
                disabled={pending}
                className="px-2 py-1 text-xs font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-500 disabled:opacity-50"
              >
                {pending ? "Finishing..." : "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
