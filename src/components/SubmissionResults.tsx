"use client";

import { useState } from "react";
import { CheckCircle2, Image as ImageIcon, RotateCcw } from "lucide-react";
import { ClassiTask } from "@/lib/types";

interface SubmissionResultsProps {
  tasks: ClassiTask[];
  onReset: () => void;
}

export function SubmissionResults({ tasks, onReset }: SubmissionResultsProps) {
  const [openShots, setOpenShots] = useState<Record<string, boolean>>({});
  const submittedTasks = tasks.filter((t) => t.status === "submitted");

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-6 text-center shadow-sm">
        <CheckCircle2 className="mx-auto h-11 w-11 text-emerald-600" />
        <h2 className="mt-3 text-xl font-bold text-emerald-950">
          課題の提出が完了しました
        </h2>
        <p className="mt-1 text-sm text-emerald-800">
          {submittedTasks.length} 件の課題提出が正常に記録されました。
        </p>
      </div>

      <div className="space-y-4">
        {submittedTasks.map((task) => {
          const showShot = Boolean(openShots[task.id]);
          return (
            <div
              key={task.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    提出完了
                  </span>
                  <h3 className="mt-2 text-base font-bold text-slate-900">
                    {task.title}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {task.subjectOrGroup} ・ 提出日時:{" "}
                    {task.submissionResult
                      ? new Date(
                          task.submissionResult.submittedAt
                        ).toLocaleString("ja-JP")
                      : "-"}
                  </p>
                </div>

                {task.submissionResult?.screenshotBase64 && (
                  <button
                    type="button"
                    onClick={() =>
                      setOpenShots((prev) => ({
                        ...prev,
                        [task.id]: !prev[task.id],
                      }))
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <ImageIcon className="h-3.5 w-3.5" />
                    <span>
                      {showShot
                        ? "完了画面スクショを閉じる"
                        : "完了画面スクショを確認"}
                    </span>
                  </button>
                )}
              </div>

              {task.aiSolution && (
                <div className="mt-3 rounded-xl bg-slate-50 p-3 text-xs text-slate-700">
                  <span className="font-semibold text-slate-900">
                    提出した解答:{" "}
                  </span>
                  {task.aiSolution.answer}
                </div>
              )}

              {showShot && task.submissionResult?.screenshotBase64 && (
                <div className="mt-3 overflow-hidden rounded-xl border border-slate-200">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={task.submissionResult.screenshotBase64}
                    alt={`${task.title} 提出完了画面`}
                    className="w-full object-contain"
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex justify-center">
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-800"
        >
          <RotateCcw className="h-4 w-4" />
          <span>セッションを終了してトップに戻る</span>
        </button>
      </div>
    </div>
  );
}
