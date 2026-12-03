"use client";

import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  RotateCcw,
  Terminal,
} from "lucide-react";
import { SessionSnapshot } from "@/lib/types";

interface ProgressTrackerProps {
  snapshot: SessionSnapshot;
  onReset: () => void;
}

export function ProgressTracker({ snapshot, onReset }: ProgressTrackerProps) {
  const latestLog = snapshot.logs[snapshot.logs.length - 1];
  const progress = latestLog?.progress ?? 5;
  const isError = snapshot.phase === "error";
  const isRunning =
    snapshot.phase === "scanning" || snapshot.phase === "submitting";

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {isError ? (
              <AlertCircle className="h-6 w-6 text-red-600" />
            ) : isRunning ? (
              <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
            ) : (
              <CheckCircle2 className="h-6 w-6 text-emerald-600" />
            )}
            <div>
              <h2 className="text-base font-bold text-slate-900">
                {isError
                  ? "処理が中断されました"
                  : isRunning
                    ? "自動処理を実行中…"
                    : "スキャン完了"}
              </h2>
              <p className="text-sm text-slate-600">
                {latestLog?.message || "準備中…"}
              </p>
            </div>
          </div>
          <span className="text-sm font-semibold tabular-nums text-slate-700">
            {progress}%
          </span>
        </div>

        <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              isError
                ? "bg-red-500"
                : progress >= 100
                  ? "bg-emerald-500"
                  : "bg-blue-600"
            }`}
            style={{ width: `${Math.min(100, Math.max(5, progress))}%` }}
          />
        </div>

        {/* Log history */}
        <div className="mt-5 rounded-xl border border-slate-200 bg-slate-950 p-3.5 text-xs text-slate-200">
          <div className="mb-2 flex items-center gap-1.5 text-slate-400">
            <Terminal className="h-3.5 w-3.5" />
            <span>リアルタイム処理ログ</span>
          </div>
          <div className="max-h-44 space-y-1.5 overflow-y-auto font-mono">
            {snapshot.logs.map((log, idx) => (
              <div key={`${log.timestamp}-${idx}`} className="flex gap-2">
                <span className="shrink-0 text-slate-500">
                  {new Date(log.timestamp).toLocaleTimeString("ja-JP")}
                </span>
                <span
                  className={
                    log.level === "error"
                      ? "text-red-400"
                      : log.level === "warning"
                        ? "text-amber-300"
                        : log.level === "success"
                          ? "text-emerald-400"
                          : "text-slate-200"
                  }
                >
                  {log.message}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Error detail card */}
        {isError && snapshot.error && (
          <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4">
            <h3 className="text-sm font-bold text-red-900">
              {snapshot.error.title}
            </h3>
            <p className="mt-1 text-xs text-red-800">{snapshot.error.detail}</p>
            <div className="mt-3 rounded-lg bg-white/80 p-3 text-xs text-slate-800">
              <span className="font-semibold">対処法: </span>
              {snapshot.error.suggestion}
            </div>
            <button
              type="button"
              onClick={onReset}
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>ログイン画面に戻る</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
