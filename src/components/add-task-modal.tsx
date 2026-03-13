"use client";

import { useState } from "react";
import { X } from "lucide-react";
import type { GitHubLabel } from "@/lib/types";

interface AddTaskModalProps {
  open: boolean;
  onClose: () => void;
  labels: GitHubLabel[];
  onSubmit: (title: string, body: string, labels: string[]) => Promise<{ number: number; url: string }>;
}

export function AddTaskModal({ open, onClose, labels, onSubmit }: AddTaskModalProps) {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [selectedLabels, setSelectedLabels] = useState<string[]>([]);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [created, setCreated] = useState<{ number: number; url: string } | null>(null);

  if (!open) return null;

  const toggleLabel = (label: string) => {
    setSelectedLabels((prev) =>
      prev.includes(label) ? prev.filter((l) => l !== label) : [...prev, label]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError("Title is required");
      return;
    }
    setError("");
    setPending(true);
    try {
      const result = await onSubmit(title.trim(), body.trim(), selectedLabels);
      setCreated(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create issue");
    } finally {
      setPending(false);
    }
  };

  const handleClose = () => {
    if (created) window.location.reload();
    setTitle("");
    setBody("");
    setSelectedLabels([]);
    setError("");
    setCreated(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 dark:bg-black/50" onClick={handleClose}>
      <div
        className="w-full max-w-lg rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 px-5 py-4">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">Add Task</h2>
          <button onClick={handleClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
            <X className="h-5 w-5" />
          </button>
        </div>

        {created ? (
          <div className="px-5 py-8 text-center">
            <p className="text-lg text-slate-900 dark:text-slate-100">Issue #{created.number} created</p>
            <a
              href={created.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-block text-sm text-indigo-600 hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-300"
            >
              View on GitHub
            </a>
            <div className="mt-6">
              <button
                onClick={handleClose}
                className="rounded-md bg-slate-100 dark:bg-slate-700 px-4 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-600"
              >
                Close
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 px-5 py-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-500 dark:text-slate-400">Title *</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Issue title"
                className="w-full rounded-md border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 px-3 py-2 text-sm text-slate-700 dark:text-slate-200 placeholder-slate-400 focus:border-indigo-400 focus:outline-none"
                autoFocus
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-500 dark:text-slate-400">Description</label>
              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="What needs to be done?"
                rows={4}
                className="w-full rounded-md border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 px-3 py-2 text-sm text-slate-700 dark:text-slate-200 placeholder-slate-400 focus:border-indigo-400 focus:outline-none resize-none"
              />
            </div>

            {labels.length > 0 && (
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-500 dark:text-slate-400">Labels</label>
                <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto">
                  {labels.map((label) => {
                    const active = selectedLabels.includes(label.name);
                    return (
                      <button
                        key={label.name}
                        type="button"
                        onClick={() => toggleLabel(label.name)}
                        className={`rounded-full border px-2.5 py-1 text-xs transition-colors ${
                          active
                            ? "border-indigo-400 bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 dark:border-indigo-600"
                            : "border-slate-200 bg-white text-slate-500 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:border-slate-600"
                        }`}
                      >
                        <span
                          className="inline-block w-2 h-2 rounded-full mr-1.5"
                          style={{ backgroundColor: `#${label.color}` }}
                        />
                        {label.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {error && <p className="text-sm text-red-500">{error}</p>}

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={handleClose}
                className="rounded-md px-4 py-2 text-sm text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={pending}
                className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-50"
              >
                {pending ? "Creating..." : "Create Issue"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
