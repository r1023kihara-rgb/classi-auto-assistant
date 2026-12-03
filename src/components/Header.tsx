"use client";

import { Bot, LogOut, ShieldCheck, Sparkles } from "lucide-react";

interface HeaderProps {
  hasSession: boolean;
  demoMode: boolean;
  onLogout: () => void;
}

export function Header({ hasSession, demoMode, onLogout }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
            <Bot className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold tracking-tight text-slate-900">
                Classi Auto Assistant
              </h1>
              {hasSession && (
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    demoMode
                      ? "bg-violet-100 text-violet-700"
                      : "bg-emerald-100 text-emerald-700"
                  }`}
                >
                  <Sparkles className="h-3 w-3" />
                  {demoMode ? "デモモード" : "本番セッション"}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500">
              未提出課題のスキャン・AI解答生成・提出を一画面で完結
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs text-slate-600 sm:flex">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            <span>認証情報はメモリのみ保持</span>
          </div>
          {hasSession && (
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 hover:text-red-600"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>セッション終了</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
