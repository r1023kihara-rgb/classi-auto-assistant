"use client";

import { useState } from "react";
import {
  Eye,
  EyeOff,
  Play,
  ShieldAlert,
  Sparkles,
  CheckCircle2,
  Zap,
  Monitor,
} from "lucide-react";
import { ExecutionMode } from "@/lib/types";

interface LoginScanFormProps {
  onStart: (params: {
    classiId: string;
    password: string;
    mode: ExecutionMode;
    demoMode: boolean;
    headless: boolean;
  }) => void;
  isSubmitting: boolean;
  formError: string | null;
}

export function LoginScanForm({
  onStart,
  isSubmitting,
  formError,
}: LoginScanFormProps) {
  const [classiId, setClassiId] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [mode, setMode] = useState<ExecutionMode>("confirm");
  const [demoMode, setDemoMode] = useState(false);
  const [headless, setHeadless] = useState(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onStart({
      classiId,
      password,
      mode,
      demoMode,
      headless,
    });
  };

  return (
    <div className="mx-auto max-w-2xl">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6">
          <h2 className="text-xl font-bold text-slate-900">
            Classi ログイン ＆ 未提出課題スキャン
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Classi ID とパスワードを入力すると、学習トレーニング・Webテスト・校内グループ・アンケートを自動巡回します。
          </p>
        </div>

        {/* Demo Mode Banner */}
        <div className="mb-6 rounded-xl border border-violet-200 bg-violet-50/70 p-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-violet-600" />
              <div>
                <p className="text-sm font-semibold text-violet-950">
                  デモモード（モック課題で動作確認）
                </p>
                <p className="mt-0.5 text-xs text-violet-800">
                  Classi アカウントを使わずに、未提出課題の取得 → AI解答生成 → 確認・提出完了までの一連の動作を体験できます。
                </p>
              </div>
            </div>
            <label className="relative inline-flex cursor-pointer items-center shrink-0">
              <input
                type="checkbox"
                checked={demoMode}
                onChange={(e) => setDemoMode(e.target.checked)}
                className="peer sr-only"
                aria-label="デモモードを有効にする"
              />
              <div className="h-6 w-11 rounded-full bg-slate-300 transition peer-checked:bg-violet-600 after:absolute after:top-0.5 after:left-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-all peer-checked:after:translate-x-5" />
            </label>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {!demoMode && (
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="classi-id"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Classi ID
                </label>
                <input
                  id="classi-id"
                  type="text"
                  value={classiId}
                  onChange={(e) => setClassiId(e.target.value)}
                  placeholder="例: s1234567"
                  autoComplete="username"
                  required={!demoMode}
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div>
                <label
                  htmlFor="classi-password"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  パスワード
                </label>
                <div className="relative">
                  <input
                    id="classi-password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Classi のパスワードを入力"
                    autoComplete="current-password"
                    required={!demoMode}
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 pr-11 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 hover:text-slate-600"
                    aria-label={
                      showPassword ? "パスワードを隠す" : "パスワードを表示"
                    }
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Execution Mode Toggle */}
          <div>
            <span className="mb-2 block text-sm font-medium text-slate-700">
              提出モード
            </span>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setMode("confirm")}
                className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition ${
                  mode === "confirm"
                    ? "border-blue-600 bg-blue-50/70 ring-2 ring-blue-600/20"
                    : "border-slate-200 bg-white hover:bg-slate-50"
                }`}
              >
                <CheckCircle2
                  className={`mt-0.5 h-5 w-5 shrink-0 ${
                    mode === "confirm" ? "text-blue-600" : "text-slate-400"
                  }`}
                />
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-semibold text-slate-900">
                      確認モード
                    </span>
                    <span className="rounded bg-blue-100 px-1.5 py-0.5 text-[10px] font-semibold text-blue-700">
                      推奨
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-600">
                    AIの解答・解説を確認し、必要に応じて編集してから提出します。
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setMode("auto")}
                className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition ${
                  mode === "auto"
                    ? "border-blue-600 bg-blue-50/70 ring-2 ring-blue-600/20"
                    : "border-slate-200 bg-white hover:bg-slate-50"
                }`}
              >
                <Zap
                  className={`mt-0.5 h-5 w-5 shrink-0 ${
                    mode === "auto" ? "text-blue-600" : "text-slate-400"
                  }`}
                />
                <div>
                  <span className="text-sm font-semibold text-slate-900">
                    自動提出モード
                  </span>
                  <p className="mt-0.5 text-xs text-slate-600">
                    AI解答生成後、確認なしでそのままフォーム入力・提出まで実行します。
                  </p>
                </div>
              </button>
            </div>
          </div>

          {/* Headless Fallback Option */}
          {!demoMode && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  checked={!headless}
                  onChange={(e) => setHeadless(!e.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-1.5 text-sm font-medium text-slate-800">
                    <Monitor className="h-4 w-4 text-slate-500" />
                    <span>手動認証フォールバック（ヘッドレスOFF）</span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-600">
                    Google / Microsoft アカウント連携や2段階認証が必要な場合、ブラウザ画面を表示して手動で認証できます。
                  </p>
                </div>
              </label>
            </div>
          )}

          {formError && (
            <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-800">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
              <span>{formError}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Play className="h-4 w-4" />
            <span>
              {isSubmitting
                ? "開始中…"
                : demoMode
                  ? "デモモードでスキャンを開始"
                  : "ログインして未提出課題をスキャン"}
            </span>
          </button>
        </form>
      </div>
    </div>
  );
}
