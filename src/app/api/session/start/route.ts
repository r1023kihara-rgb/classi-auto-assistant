import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { launchClassiBrowser } from "@/automation/classi/browserManager";
import { ClassiAuthError, loginToClassi } from "@/automation/classi/login";
import { scanTrainingTasks } from "@/automation/classi/training";
import { scanWebtestTasks } from "@/automation/classi/webtest";
import { scanGroupTasks } from "@/automation/classi/group";
import { scanQuestionnaireTasks } from "@/automation/classi/questionnaire";
import {
  extractQuestionDetail,
  submitTaskAnswer,
} from "@/automation/classi/taskSolverRunner";
import { createDemoSubmissionScreenshot, createDemoTasks } from "@/lib/demoData";
import { solveTaskWithGemini } from "@/lib/gemini";
import { safeLog } from "@/lib/logger";
import {
  createSession,
  emitProgress,
  getSession,
  setSessionPhase,
  updateSessionSnapshot,
  updateTaskInSession,
} from "@/lib/sessionStore";
import { ClassiTask, ExecutionMode } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      classiId?: string;
      password?: string;
      mode?: ExecutionMode;
      demoMode?: boolean;
      headless?: boolean;
    };

    const demoMode = Boolean(body.demoMode);
    const mode: ExecutionMode = body.mode === "auto" ? "auto" : "confirm";
    const headless = body.headless !== false;
    const classiId = (body.classiId ?? "").trim();
    const password = body.password ?? "";

    if (!demoMode && (!classiId || !password)) {
      return NextResponse.json(
        { error: "Classi ID とパスワードを入力してください。" },
        { status: 400 }
      );
    }

    const sessionId = randomUUID();
    createSession({
      sessionId,
      mode,
      demoMode,
      headless,
      secretsToMask: password ? [password] : [],
    });

    // Run workflow asynchronously so the client can subscribe via SSE
    void runSessionWorkflow({
      sessionId,
      classiId,
      password,
      mode,
      demoMode,
      headless,
    });

    return NextResponse.json({ sessionId });
  } catch (error) {
    safeLog("error", `Failed to start session: ${String(error)}`);
    return NextResponse.json(
      { error: "セッションの開始に失敗しました。" },
      { status: 500 }
    );
  }
}

async function runSessionWorkflow(params: {
  sessionId: string;
  classiId: string;
  password: string;
  mode: ExecutionMode;
  demoMode: boolean;
  headless: boolean;
}) {
  const { sessionId, classiId, password, mode, demoMode, headless } = params;
  const session = getSession(sessionId);
  if (!session) return;

  try {
    let allTasks: ClassiTask[] = [];

    if (demoMode) {
      await runDemoScan(sessionId);
      allTasks = createDemoTasks();
      updateSessionSnapshot(sessionId, (snap) => {
        snap.tasks = allTasks;
        snap.categorySummaries = [
          {
            category: "training",
            label: "学習トレーニング",
            checked: true,
            count: allTasks.filter((t) => t.category === "training").length,
          },
          {
            category: "webtest",
            label: "Webテスト",
            checked: true,
            count: allTasks.filter((t) => t.category === "webtest").length,
          },
          {
            category: "group",
            label: "校内グループ",
            checked: true,
            count: allTasks.filter((t) => t.category === "group").length,
          },
          {
            category: "questionnaire",
            label: "アンケート",
            checked: true,
            count: allTasks.filter((t) => t.category === "questionnaire").length,
          },
        ];
      });
    } else {
      const { browser, context, page } = await launchClassiBrowser(headless);
      session.browser = browser;
      session.context = context;
      session.page = page;

      await loginToClassi({ page, sessionId, classiId, password, headless });

      const trainingTasks = await scanTrainingTasks(page, sessionId);
      const webtestTasks = await scanWebtestTasks(page, sessionId);
      const groupTasks = await scanGroupTasks(page, sessionId);
      const questionnaireTasks = await scanQuestionnaireTasks(page, sessionId);

      allTasks = [
        ...trainingTasks,
        ...webtestTasks,
        ...groupTasks,
        ...questionnaireTasks,
      ];

      updateSessionSnapshot(sessionId, (snap) => {
        snap.tasks = allTasks;
        snap.categorySummaries = [
          {
            category: "training",
            label: "学習トレーニング",
            checked: true,
            count: trainingTasks.length,
          },
          {
            category: "webtest",
            label: "Webテスト",
            checked: true,
            count: webtestTasks.length,
          },
          {
            category: "group",
            label: "校内グループ",
            checked: true,
            count: groupTasks.length,
          },
          {
            category: "questionnaire",
            label: "アンケート",
            checked: true,
            count: questionnaireTasks.length,
          },
        ];
      });
    }

    if (allTasks.length === 0) {
      emitProgress(sessionId, {
        step: "done",
        message: "スキャン完了: 現在、未提出の課題はありません。",
        progress: 100,
        level: "success",
      });
      setSessionPhase(sessionId, "review");
      return;
    }

    if (mode === "auto") {
      setSessionPhase(sessionId, "submitting");
      for (let i = 0; i < allTasks.length; i++) {
        const task = allTasks[i];
        emitProgress(sessionId, {
          step: "auto-solve",
          message: `AI解答を作成中 (${i + 1}/${allTasks.length}): ${task.title}`,
          progress: 100,
          level: "info",
        });

        updateTaskInSession(sessionId, task.id, (t) => ({
          ...t,
          status: "solving",
        }));

        let detail = task.questionDetail;
        if (!demoMode && session.page && !detail) {
          detail = await extractQuestionDetail(session.page, task);
        }

        const taskWithDetail: ClassiTask = {
          ...task,
          questionDetail: detail,
        };

        const aiSolution = await solveTaskWithGemini(taskWithDetail, demoMode);

        updateTaskInSession(sessionId, task.id, (t) => ({
          ...t,
          questionDetail: detail,
          aiSolution,
          status: "submitting",
        }));

        emitProgress(sessionId, {
          step: "auto-submit",
          message: `自動提出を実行中 (${i + 1}/${allTasks.length}): ${task.title}`,
          progress: 100,
          level: "info",
        });

        const submissionResult = demoMode
          ? {
              status: "submitted" as const,
              submittedAt: new Date().toISOString(),
              screenshotBase64: createDemoSubmissionScreenshot({
                ...taskWithDetail,
                aiSolution,
              }),
              message: "デモモードで自動提出を完了しました。",
            }
          : await submitTaskAnswer(
              session.page!,
              taskWithDetail,
              aiSolution.answer
            );

        updateTaskInSession(sessionId, task.id, (t) => ({
          ...t,
          status: "submitted",
          submissionResult,
        }));
      }

      emitProgress(sessionId, {
        step: "done",
        message: `すべての未提出課題（${allTasks.length}件）の自動提出が完了しました。`,
        progress: 100,
        level: "success",
      });
      setSessionPhase(sessionId, "completed");
    } else {
      emitProgress(sessionId, {
        step: "done",
        message: `スキャン完了（未提出課題: ${allTasks.length}件）。AI解答を作成して確認してください。`,
        progress: 100,
        level: "success",
      });
      setSessionPhase(sessionId, "review");
    }
  } catch (error) {
    if (error instanceof ClassiAuthError) {
      emitProgress(sessionId, {
        step: "error",
        message: error.title,
        progress: 100,
        level: "error",
      });
      updateSessionSnapshot(sessionId, (snap) => {
        snap.phase = "error";
        snap.error = {
          code: error.code,
          title: error.title,
          detail: error.detail,
          suggestion: error.suggestion,
        };
      });
      return;
    }

    const msg = error instanceof Error ? error.message : String(error);
    safeLog("error", `Workflow error: ${msg}`, [password]);
    emitProgress(sessionId, {
      step: "error",
      message: "処理中に予期しないエラーが発生しました。",
      progress: 100,
      level: "error",
    });
    updateSessionSnapshot(sessionId, (snap) => {
      snap.phase = "error";
      snap.error = {
        code: "UNKNOWN",
        title: "処理中にエラーが発生しました",
        detail: msg,
        suggestion: "入力内容と環境変数（GEMINI_API_KEY等）を確認して再度お試しください。",
      };
    });
  }
}

async function runDemoScan(sessionId: string) {
  const steps = [
    { step: "login", message: "Classi にログイン中…（デモモード）", progress: 20 },
    { step: "training", message: "学習トレーニングを確認中…", progress: 45 },
    { step: "webtest", message: "Webテスト（未解答テスト）を確認中…", progress: 65 },
    { step: "group", message: "校内グループを確認中…", progress: 80 },
    { step: "questionnaire", message: "アンケートを確認中…", progress: 95 },
  ];

  for (const s of steps) {
    emitProgress(sessionId, {
      step: s.step,
      message: s.message,
      progress: s.progress,
      level: "info",
    });
    await new Promise((r) => setTimeout(r, 350));
  }
}
