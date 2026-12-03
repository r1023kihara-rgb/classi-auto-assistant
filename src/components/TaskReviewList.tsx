"use client";

import { useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  Clock,
  ExternalLink,
  Image as ImageIcon,
  Loader2,
  Send,
  Sparkles,
  Wand2,
} from "lucide-react";
import { CategorySummary, ClassiTask } from "@/lib/types";

interface TaskReviewListProps {
  tasks: ClassiTask[];
  categorySummaries: CategorySummary[];
  onSolveTask: (taskId: string) => Promise<void>;
  onSolveAll: () => Promise<void>;
  onSubmitTask: (taskId: string, answer: string) => Promise<void>;
  onReset: () => void;
}

const CATEGORY_BADGE: Record<
  ClassiTask["category"],
  { label: string; className: string }
> = {
  training: {
    label: "学習トレーニング",
    className: "bg-blue-100 text-blue-700",
  },
  webtest: {
    label: "Webテスト",
    className: "bg-teal-100 text-teal-700",
  },
  group: {
    label: "校内グループ",
    className: "bg-amber-100 text-amber-800",
  },
  questionnaire: {
    label: "アンケート",
    className: "bg-violet-100 text-violet-700",
  },
};

const CONFIDENCE_BADGE = {
  高: "bg-emerald-100 text-emerald-700",
  中: "bg-amber-100 text-amber-800",
  低: "bg-red-100 text-red-700",
};

export function TaskReviewList({
  tasks,
  categorySummaries,
  onSolveTask,
  onSolveAll,
  onSubmitTask,
  onReset,
}: TaskReviewListProps) {
  const [editedAnswers, setEditedAnswers] = useState<Record<string, string>>({});
  const [expandedScreenshots, setExpandedScreenshots] = useState<
    Record<string, boolean>
  >({});
  const [isSolvingAll, setIsSolvingAll] = useState(false);

  const pendingTasks = tasks.filter((t) => t.status === "pending");

  const handleSolveAllClick = async () => {
    setIsSolvingAll(true);
    try {
      await onSolveAll();
    } finally {
      setIsSolvingAll(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Category Summary */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-bold text-slate-900">
            カテゴリ別スキャン結果
          </h2>
          {pendingTasks.length > 0 && (
            <button
              type="button"
              onClick={handleSolveAllClick}
              disabled={isSolvingAll}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-60"
            >
              {isSolvingAll ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Wand2 className="h-3.5 w-3.5" />
              )}
              <span>未解答をすべてAIで解答生成 ({pendingTasks.length}件)</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {categorySummaries.map((cat) => (
            <div
              key={cat.category}
              className="rounded-xl border border-slate-200 bg-slate-50 p-3"
            >
              <div className="text-xs font-medium text-slate-600">
                {cat.label}
              </div>
              <div className="mt-1 flex items-baseline gap-1">
                <span className="text-2xl font-bold text-slate-900">
                  {cat.count}
                </span>
                <span className="text-xs text-slate-500">件</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Empty State */}
      {tasks.length === 0 ? (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-8 text-center">
          <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
          <h3 className="mt-3 text-lg font-bold text-emerald-950">
            現在、未提出の課題はありません
          </h3>
          <p className="mt-1 text-sm text-emerald-800">
            学習トレーニング・Webテスト・校内グループ・アンケートすべて確認済みです。
          </p>
          <button
            type="button"
            onClick={onReset}
            className="mt-5 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            トップへ戻る
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {tasks.map((task) => {
            const badge = CATEGORY_BADGE[task.category];
            const currentAnswer =
              editedAnswers[task.id] ?? task.aiSolution?.answer ?? "";
            const showShot = Boolean(expandedScreenshots[task.id]);

            return (
              <div
                key={task.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
              >
                {/* Header */}
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${badge.className}`}
                      >
                        {badge.label}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-slate-600">
                        <BookOpen className="h-3.5 w-3.5" />
                        {task.subjectOrGroup}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                        <Clock className="h-3.5 w-3.5" />
                        期限: {task.dueDate}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900">
                      {task.title}
                    </h3>
                  </div>

                  <a
                    href={task.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                  >
                    <span>Classiで開く</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>

                {/* Question Preview */}
                {task.questionDetail && (
                  <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-500">
                        設問内容
                      </span>
                      {task.questionDetail.screenshotBase64 && (
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedScreenshots((prev) => ({
                              ...prev,
                              [task.id]: !prev[task.id],
                            }))
                          }
                          className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline"
                        >
                          <ImageIcon className="h-3.5 w-3.5" />
                          <span>
                            {showShot
                              ? "問題画面スクショを閉じる"
                              : "問題画面スクショを表示"}
                          </span>
                        </button>
                      )}
                    </div>
                    <p className="mt-1.5 whitespace-pre-wrap text-sm text-slate-800">
                      {task.questionDetail.promptText}
                    </p>
                    {task.questionDetail.choices && (
                      <ul className="mt-2.5 space-y-1 text-xs text-slate-700">
                        {task.questionDetail.choices.map((c, idx) => (
                          <li
                            key={idx}
                            className="rounded-lg bg-white px-3 py-1.5 border border-slate-200"
                          >
                            {c}
                          </li>
                        ))}
                      </ul>
                    )}
                    {showShot && task.questionDetail.screenshotBase64 && (
                      <div className="mt-3 overflow-hidden rounded-lg border border-slate-200 bg-white">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={task.questionDetail.screenshotBase64}
                          alt={`${task.title} 問題画面`}
                          className="w-full object-contain"
                        />
                      </div>
                    )}
                  </div>
                )}

                {/* Actions / AI Solution */}
                <div className="mt-4">
                  {task.status === "pending" && (
                    <button
                      type="button"
                      onClick={() => void onSolveTask(task.id)}
                      className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-slate-800"
                    >
                      <Sparkles className="h-4 w-4 text-amber-300" />
                      <span>Gemini AI で解答を生成する</span>
                    </button>
                  )}

                  {task.status === "solving" && (
                    <div className="inline-flex items-center gap-2 rounded-xl bg-blue-50 px-4 py-2.5 text-xs font-medium text-blue-700">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>設問を解析し、AI解答を生成中…</span>
                    </div>
                  )}

                  {(task.status === "ready" || task.status === "submitting") &&
                    task.aiSolution && (
                      <div className="space-y-3 rounded-xl border border-blue-200 bg-blue-50/50 p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <Sparkles className="h-4 w-4 text-blue-600" />
                            <span className="text-xs font-bold text-blue-950">
                              AI 解答プレビュー（編集可能）
                            </span>
                          </div>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                              CONFIDENCE_BADGE[task.aiSolution.confidence]
                            }`}
                          >
                            確信度: {task.aiSolution.confidence}
                          </span>
                        </div>

                        <div>
                          <label
                            htmlFor={`answer-${task.id}`}
                            className="mb-1 block text-xs font-medium text-slate-700"
                          >
                            提出する解答
                          </label>
                          <textarea
                            id={`answer-${task.id}`}
                            rows={
                              task.questionDetail?.questionType === "choice"
                                ? 2
                                : 3
                            }
                            value={currentAnswer}
                            onChange={(e) =>
                              setEditedAnswers((prev) => ({
                                ...prev,
                                [task.id]: e.target.value,
                              }))
                            }
                            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                          />
                        </div>

                        <div className="rounded-lg bg-white/80 p-3 text-xs text-slate-700">
                          <span className="font-semibold text-slate-900">
                            解説・根拠:{" "}
                          </span>
                          {task.aiSolution.explanation}
                        </div>

                        <div className="flex justify-end">
                          <button
                            type="button"
                            disabled={
                              task.status === "submitting" ||
                              !currentAnswer.trim()
                            }
                            onClick={() =>
                              void onSubmitTask(task.id, currentAnswer)
                            }
                            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-60"
                          >
                            {task.status === "submitting" ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Send className="h-4 w-4" />
                            )}
                            <span>
                              {task.status === "submitting"
                                ? "提出中…"
                                : "この内容で提出する"}
                            </span>
                          </button>
                        </div>
                      </div>
                    )}

                  {task.status === "submitted" && task.submissionResult && (
                    <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      <span>
                        提出完了（
                        {new Date(
                          task.submissionResult.submittedAt
                        ).toLocaleString("ja-JP")}
                        ）
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
