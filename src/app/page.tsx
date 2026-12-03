"use client";

import { useEffect, useRef, useState } from "react";
import { DisclaimerFooter } from "@/components/DisclaimerFooter";
import { Header } from "@/components/Header";
import { LoginScanForm } from "@/components/LoginScanForm";
import { ProgressTracker } from "@/components/ProgressTracker";
import { SubmissionResults } from "@/components/SubmissionResults";
import { TaskReviewList } from "@/components/TaskReviewList";
import { ExecutionMode, SessionSnapshot } from "@/lib/types";

export default function HomePage() {
  const [snapshot, setSnapshot] = useState<SessionSnapshot | null>(null);
  const [isStarting, setIsStarting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const eventSourceRef = useRef<EventSource | null>(null);

  useEffect(() => {
    return () => {
      eventSourceRef.current?.close();
    };
  }, []);

  const connectSSE = (sessionId: string) => {
    eventSourceRef.current?.close();
    const es = new EventSource(`/api/session/status?sessionId=${sessionId}`);
    eventSourceRef.current = es;

    es.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data) as SessionSnapshot;
        setSnapshot(data);
      } catch {
        // Ignore malformed heartbeat/event
      }
    };

    es.onerror = () => {
      // Keep existing snapshot; EventSource will auto-retry or close on logout
    };
  };

  const handleStart = async (params: {
    classiId: string;
    password: string;
    mode: ExecutionMode;
    demoMode: boolean;
    headless: boolean;
  }) => {
    setFormError(null);
    setActionError(null);
    setIsStarting(true);

    try {
      const res = await fetch("/api/session/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params),
      });
      const data = (await res.json()) as { sessionId?: string; error?: string };

      if (!res.ok || !data.sessionId) {
        setFormError(data.error || "スキャンの開始に失敗しました。");
        return;
      }

      connectSSE(data.sessionId);
    } catch {
      setFormError("サーバーとの通信に失敗しました。");
    } finally {
      setIsStarting(false);
    }
  };

  const handleSolveTask = async (taskId: string) => {
    if (!snapshot) return;
    setActionError(null);
    const res = await fetch("/api/tasks/solve", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId: snapshot.sessionId, taskId }),
    });
    if (!res.ok) {
      const data = (await res.json()) as { error?: string };
      setActionError(data.error || "AI解答の生成に失敗しました。");
    }
  };

  const handleSolveAll = async () => {
    if (!snapshot) return;
    const targets = snapshot.tasks.filter((t) => t.status === "pending");
    for (const task of targets) {
      await handleSolveTask(task.id);
    }
  };

  const handleSubmitTask = async (taskId: string, answer: string) => {
    if (!snapshot) return;
    setActionError(null);
    const res = await fetch("/api/tasks/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sessionId: snapshot.sessionId,
        taskId,
        answer,
      }),
    });
    if (!res.ok) {
      const data = (await res.json()) as { error?: string };
      setActionError(data.error || "提出処理に失敗しました。");
    }
  };

  const handleLogout = async () => {
    eventSourceRef.current?.close();
    eventSourceRef.current = null;
    if (snapshot?.sessionId) {
      await fetch("/api/session/logout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId: snapshot.sessionId }),
      }).catch(() => {});
    }
    setSnapshot(null);
    setFormError(null);
    setActionError(null);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        hasSession={Boolean(snapshot)}
        demoMode={Boolean(snapshot?.demoMode)}
        onLogout={() => void handleLogout()}
      />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6">
        {actionError && (
          <div className="mx-auto mb-6 max-w-4xl rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            {actionError}
          </div>
        )}

        {!snapshot && (
          <LoginScanForm
            onStart={(params) => void handleStart(params)}
            isSubmitting={isStarting}
            formError={formError}
          />
        )}

        {snapshot &&
          (snapshot.phase === "scanning" ||
            snapshot.phase === "submitting" ||
            snapshot.phase === "error") && (
            <ProgressTracker
              snapshot={snapshot}
              onReset={() => void handleLogout()}
            />
          )}

        {snapshot && snapshot.phase === "review" && (
          <TaskReviewList
            tasks={snapshot.tasks}
            categorySummaries={snapshot.categorySummaries}
            onSolveTask={handleSolveTask}
            onSolveAll={handleSolveAll}
            onSubmitTask={handleSubmitTask}
            onReset={() => void handleLogout()}
          />
        )}

        {snapshot && snapshot.phase === "completed" && (
          <SubmissionResults
            tasks={snapshot.tasks}
            onReset={() => void handleLogout()}
          />
        )}
      </main>

      <DisclaimerFooter />
    </div>
  );
}
