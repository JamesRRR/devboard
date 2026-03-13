"use client";

import { AlertTriangle, Bug, Zap, Clock, Radio } from "lucide-react";
import type { DashboardStats } from "@/lib/types";

interface StatsBarProps {
  stats: DashboardStats;
}

export function StatsBar({ stats }: StatsBarProps) {
  const items = [
    { label: "Total Open", value: stats.totalOpen, icon: Bug, color: "text-indigo-500" },
    { label: "P0 Critical", value: stats.byPriority["P0-critical"], icon: AlertTriangle, color: "text-red-500" },
    { label: "P1 High", value: stats.byPriority["P1-high"], icon: Zap, color: "text-orange-500" },
    { label: "P2 Medium", value: stats.byPriority["P2-medium"], icon: Clock, color: "text-yellow-500" },
    { label: "Active Sessions", value: stats.activeSessions, icon: Radio, color: "text-green-500" },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
      {items.map((item) => (
        <div
          key={item.label}
          className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-4 flex items-center gap-3 shadow-sm"
        >
          <item.icon className={`w-5 h-5 ${item.color} shrink-0`} />
          <div>
            <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">{item.value}</div>
            <div className="text-xs text-slate-500 dark:text-slate-400">{item.label}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
