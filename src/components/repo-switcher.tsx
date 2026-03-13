"use client";

import { useState } from "react";
import { ChevronDown, Plus, Trash2, Loader2 } from "lucide-react";
import type { RepoConfig } from "@/lib/types";

interface RepoSwitcherProps {
  repos: RepoConfig[];
  activeRepo: string | null;
  onSwitch: (repoId: string) => void;
  onAdd: (repoId: string) => Promise<void>;
  onRemove: (repoId: string) => void;
}

export function RepoSwitcher({ repos, activeRepo, onSwitch, onAdd, onRemove }: RepoSwitcherProps) {
  const [open, setOpen] = useState(false);
  const [addInput, setAddInput] = useState("");
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");

  const active = repos.find((r) => r.id === activeRepo);

  const handleAdd = async () => {
    if (!addInput.trim()) return;
    setAdding(true);
    setError("");

    // Parse input: accept "owner/name" or full GitHub URL
    let repoId = addInput.trim();
    const urlMatch = repoId.match(/github\.com\/([^/]+\/[^/]+)/);
    if (urlMatch) repoId = urlMatch[1].replace(/\.git$/, "");

    try {
      await onAdd(repoId);
      setAddInput("");
      setOpen(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to add repo");
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-medium text-slate-700 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-600 transition-colors min-w-[200px]"
      >
        <span className="truncate">{active?.displayName || "Select a repo"}</span>
        <ChevronDown className="w-4 h-4 text-slate-400 shrink-0 ml-auto" />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute top-full left-0 mt-1 z-20 w-80 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-lg overflow-hidden">
            {/* Repo list */}
            {repos.length > 0 && (
              <div className="max-h-60 overflow-y-auto">
                {repos.map((repo) => (
                  <div
                    key={repo.id}
                    className={`flex items-center justify-between px-3 py-2 text-sm cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700 ${
                      repo.id === activeRepo ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300" : "text-slate-700 dark:text-slate-200"
                    }`}
                    onClick={() => {
                      onSwitch(repo.id);
                      setOpen(false);
                    }}
                  >
                    <div className="min-w-0">
                      <div className="font-medium truncate">{repo.id}</div>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemove(repo.id);
                      }}
                      className="text-slate-300 hover:text-red-400 dark:text-slate-600 dark:hover:text-red-400 shrink-0 ml-2"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Add repo */}
            <div className="border-t border-slate-100 dark:border-slate-700 p-3">
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="owner/repo or GitHub URL"
                  value={addInput}
                  onChange={(e) => setAddInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleAdd()}
                  className="flex-1 px-2.5 py-1.5 text-sm border border-slate-200 dark:border-slate-600 rounded-md text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-700 placeholder-slate-400 focus:outline-none focus:border-indigo-400"
                />
                <button
                  onClick={handleAdd}
                  disabled={adding || !addInput.trim()}
                  className="flex items-center gap-1 px-2.5 py-1.5 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-500 disabled:opacity-50"
                >
                  {adding ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
                </button>
              </div>
              {error && <p className="text-xs text-red-500 mt-1.5">{error}</p>}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
