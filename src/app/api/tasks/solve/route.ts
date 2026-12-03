import { NextRequest, NextResponse } from "next/server";
import { extractQuestionDetail } from "@/automation/classi/taskSolverRunner";
import { solveTaskWithGemini } from "@/lib/gemini";
import {
  emitProgress,
  getSession,
  updateTaskInSession,
} from "@/lib/sessionStore";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      sessionId?: string;
      taskId?: string;
    };

    const { sessionId, taskId } = body;
    if (!sessionId || !taskId) {
      return NextResponse.json(
        { error: "sessionId と taskId が必要です。" },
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
      status: "solving",
      errorMessage: undefined,
    }));

    let questionDetail = task.questionDetail;
    if (!session.snapshot.demoMode && session.page && !questionDetail) {
      emitProgress(sessionId, {
        step: "extract",
        message: `設問を取得中: ${task.title}`,
        progress: 100,
        level: "info",
      });
      questionDetail = await extractQuestionDetail(session.page, task);
    }

    const enrichedTask = { ...task, questionDetail };
    const aiSolution = await solveTaskWithGemini(
      enrichedTask,
      session.snapshot.demoMode
    );

    updateTaskInSession(sessionId, taskId, (t) => ({
      ...t,
      questionDetail,
      aiSolution,
      status: "ready",
    }));

    return NextResponse.json({
      questionDetail,
      aiSolution,
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
