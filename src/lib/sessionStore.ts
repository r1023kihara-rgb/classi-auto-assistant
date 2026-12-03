import { EventEmitter } from "events";
import type { Browser, BrowserContext, Page } from "playwright";
import {
  CategorySummary,
  ClassiTask,
  ExecutionMode,
  ProgressEvent,
  SessionPhase,
  SessionSnapshot,
} from "./types";

export interface InternalSession {
  snapshot: SessionSnapshot;
  emitter: EventEmitter;
  browser?: Browser;
  context?: BrowserContext;
  page?: Page;
  secretsToMask: string[];
  createdAt: number;
}

const globalForStore = globalThis as unknown as {
  __classiSessionStore?: Map<string, InternalSession>;
};

const sessions: Map<string, InternalSession> =
  globalForStore.__classiSessionStore ?? new Map<string, InternalSession>();

if (!globalForStore.__classiSessionStore) {
  globalForStore.__classiSessionStore = sessions;
}

const SESSION_TTL_MS = 1000 * 60 * 30; // 30 minutes

function pruneExpiredSessions() {
  const now = Date.now();
  for (const [id, session] of sessions.entries()) {
    if (now - session.createdAt > SESSION_TTL_MS) {
      void destroySession(id);
    }
  }
}

export function createSession(params: {
  sessionId: string;
  mode: ExecutionMode;
  demoMode: boolean;
  headless: boolean;
  secretsToMask?: string[];
}): InternalSession {
  pruneExpiredSessions();

  const initialCategories: CategorySummary[] = [
    { category: "training", label: "学習トレーニング", checked: false, count: 0 },
    { category: "webtest", label: "Webテスト", checked: false, count: 0 },
    { category: "group", label: "校内グループ", checked: false, count: 0 },
    { category: "questionnaire", label: "アンケート", checked: false, count: 0 },
  ];

  const session: InternalSession = {
    snapshot: {
      sessionId: params.sessionId,
      phase: "scanning",
      mode: params.mode,
      demoMode: params.demoMode,
      headless: params.headless,
      tasks: [],
      categorySummaries: initialCategories,
      logs: [],
    },
    emitter: new EventEmitter(),
    secretsToMask: params.secretsToMask ?? [],
    createdAt: Date.now(),
  };

  session.emitter.setMaxListeners(20);
  sessions.set(params.sessionId, session);
  return session;
}

export function getSession(sessionId: string): InternalSession | undefined {
  return sessions.get(sessionId);
}

export function emitProgress(
  sessionId: string,
  event: Omit<ProgressEvent, "timestamp">
) {
  const session = sessions.get(sessionId);
  if (!session) return;

  const fullEvent: ProgressEvent = {
    ...event,
    timestamp: new Date().toISOString(),
  };

  session.snapshot.logs.push(fullEvent);
  session.emitter.emit("update", session.snapshot);
}

export function updateSessionSnapshot(
  sessionId: string,
  updater: (snapshot: SessionSnapshot) => void
) {
  const session = sessions.get(sessionId);
  if (!session) return;
  updater(session.snapshot);
  session.emitter.emit("update", session.snapshot);
}

export function setSessionPhase(sessionId: string, phase: SessionPhase) {
  updateSessionSnapshot(sessionId, (snap) => {
    snap.phase = phase;
  });
}

export function updateTaskInSession(
  sessionId: string,
  taskId: string,
  updater: (task: ClassiTask) => ClassiTask
) {
  updateSessionSnapshot(sessionId, (snap) => {
    snap.tasks = snap.tasks.map((t) => (t.id === taskId ? updater(t) : t));
  });
}

export async function destroySession(sessionId: string): Promise<void> {
  const session = sessions.get(sessionId);
  if (!session) return;

  session.secretsToMask = [];

  try {
    if (session.context) {
      await session.context.close();
    }
    if (session.browser) {
      await session.browser.close();
    }
  } catch {
    // Ignore cleanup errors
  }

  session.emitter.removeAllListeners();
  sessions.delete(sessionId);
}
