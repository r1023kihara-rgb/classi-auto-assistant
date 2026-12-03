import { NextRequest, NextResponse } from "next/server";
import { submitTaskAnswer } from "@/automation/classi/taskSolverRunner";
import { createDemoSubmissionScreenshot } from "@/lib/demoData";
import {
  emitProgress,
  getSession,
  setSessionPhase,
  updateTaskInSession,
} from "@/lib/sessionStore";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      sessionId?: string;
      taskId?: string;
      answer?: string;
    };

    const { sessionId, taskId, answer } = body;
    if (!sessionId || !taskId || !answer?.trim()) {
      return NextResponse.json(
        { error: "sessionId、taskId、および解答内容が必要です。" },
        { status: 400 }
      );
    }

    const session = getSession(sessionId);
    if (!session) {
      return NextResponse.json(
        { error: "セッションが見つかりません。再度ログインしてください。" },
        { status: 404 }
      );
    }

    const task = session.snapshot.tasks.find((t) => t.id === taskId);
    if (!task) {
      return NextResponse.json(
        { error: "対象の課題が見つかりません。" },
        { status: 404 }
      );
    }

    updateTaskInSession(sessionId, taskId, (t) => ({
      ...t,
      status: "submitting",
      aiSolution: t.aiSolution
        ? { ...t.aiSolution, answer }
        : { answer, explanation: "ユーザー入力", confidence: "高" },
    }));

    const submissionResult = session.snapshot.demoMode
      ? {
          status: "submitted" as const,
          submittedAt: new Date().toISOString(),
          screenshotBase64: createDemoSubmissionScreenshot({
            ...task,
            aiSolution: task.aiSolution
              ? { ...task.aiSolution, answer }
              : { answer, explanation: "", confidence: "高" },
          }),
          message: "デモモードで提出シミュレーションを完了しました。",
        }
      : await submitTaskAnswer(session.page!, task, answer);

    updateTaskInSession(sessionId, taskId, (t) => ({
      ...t,
      status: "submitted",
      submissionResult,
    }));

    emitProgress(sessionId, {
      step: "submit",
      message: `提出完了: ${task.title}`,
      progress: 100,
      level: "success",
    });

    const updatedSession = getSession(sessionId);
    const allSubmitted = updatedSession?.snapshot.tasks.every(
      (t) => t.status === "submitted"
    );
    if (allSubmitted) {
      setSessionPhase(sessionId, "completed");
    }

    return NextResponse.json({ submissionResult });
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
