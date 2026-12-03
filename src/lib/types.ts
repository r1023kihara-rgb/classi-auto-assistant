export type TaskCategory = "training" | "webtest" | "group" | "questionnaire";

export type ExecutionMode = "confirm" | "auto";

export type ConfidenceLevel = "高" | "中" | "低";

export interface QuestionDetail {
  promptText: string;
  questionType: "choice" | "text";
  choices?: string[];
  screenshotBase64?: string;
}

export interface AISolution {
  answer: string;
  explanation: string;
  confidence: ConfidenceLevel;
  usedDemoFallback?: boolean;
}

export interface SubmissionResult {
  status: "submitted";
  submittedAt: string;
  screenshotBase64?: string;
  message: string;
}

export type TaskStatus =
  | "pending"
  | "solving"
  | "ready"
  | "submitting"
  | "submitted"
  | "error";

export interface ClassiTask {
  id: string;
  category: TaskCategory;
  title: string;
  subjectOrGroup: string;
  dueDate: string;
  url: string;
  status: TaskStatus;
  questionDetail?: QuestionDetail;
  aiSolution?: AISolution;
  submissionResult?: SubmissionResult;
  errorMessage?: string;
}

export interface CategorySummary {
  category: TaskCategory;
  label: string;
  checked: boolean;
  count: number;
  error?: string;
}

export interface ProgressEvent {
  step: string;
  message: string;
  progress: number;
  timestamp: string;
  level: "info" | "success" | "warning" | "error";
}

export type SessionPhase =
  | "idle"
  | "scanning"
  | "review"
  | "submitting"
  | "completed"
  | "error";

export interface SessionSnapshot {
  sessionId: string;
  phase: SessionPhase;
  mode: ExecutionMode;
  demoMode: boolean;
  headless: boolean;
  tasks: ClassiTask[];
  categorySummaries: CategorySummary[];
  logs: ProgressEvent[];
  error?: {
    code:
      | "INVALID_CREDENTIALS"
      | "CAPTCHA_OR_2FA"
      | "TIMEOUT"
      | "NETWORK"
      | "UNKNOWN";
    title: string;
    detail: string;
    suggestion: string;
  };
}
