import { AISolution, ClassiTask } from "./types";

function makeSvgBase64(title: string, subtitle: string, accent = "#2563eb"): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="420" viewBox="0 0 800 420">
    <rect width="800" height="420" fill="#f8fafc"/>
    <rect width="800" height="56" fill="${accent}"/>
    <text x="28" y="35" fill="#ffffff" font-family="sans-serif" font-size="20" font-weight="bold">Classi</text>
    <text x="115" y="35" fill="#dbeafe" font-family="sans-serif" font-size="14">Demo Screen Capture</text>
    <rect x="28" y="84" width="744" height="304" rx="12" fill="#ffffff" stroke="#e2e8f0" stroke-width="2"/>
    <text x="56" y="132" fill="#0f172a" font-family="sans-serif" font-size="22" font-weight="bold">${escapeXml(title)}</text>
    <text x="56" y="172" fill="#475569" font-family="sans-serif" font-size="16">${escapeXml(subtitle)}</text>
    <rect x="56" y="210" width="688" height="1" fill="#e2e8f0"/>
    <text x="56" y="252" fill="#334155" font-family="sans-serif" font-size="15">※ デモモードで生成された画面キャプチャプレビューです。</text>
    <text x="56" y="284" fill="#64748b" font-family="sans-serif" font-size="14">本番モードでは Playwright が取得した実際の問題画面・提出完了画面が表示されます。</text>
  </svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg, "utf-8").toString("base64")}`;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function createDemoTasks(): ClassiTask[] {
  return [
    {
      id: "demo-training-1",
      category: "training",
      title: "第4回 2次関数の最大・最小（確認テスト）",
      subjectOrGroup: "数学I・A",
      dueDate: "2026-12-05 23:59",
      url: "https://training.classi.jp/student/task-training/2026/12",
      status: "pending",
      questionDetail: {
        questionType: "choice",
        promptText:
          "2次関数 y = x² - 4x + 7（0 ≦ x ≦ 3）の最小値と、そのときの x の値の組み合わせとして正しいものを選べ。",
        choices: [
          "1. x = 0 のとき 最小値 7",
          "2. x = 2 のとき 最小値 3",
          "3. x = 3 のとき 最小値 4",
          "4. x = 2 のとき 最小値 5",
        ],
        screenshotBase64: makeSvgBase64(
          "学習トレーニング：数学I・A",
          "2次関数 y = x² - 4x + 7 (0 ≦ x ≦ 3) の最小値を求めよ",
          "#2563eb"
        ),
      },
    },
    {
      id: "demo-webtest-1",
      category: "webtest",
      title: "英語表現 関係代名詞・関係副詞 小テスト",
      subjectOrGroup: "英語コミュニケーションII",
      dueDate: "2026-12-06 18:00",
      url: "https://platform.classi.jp/webtest/#/exam",
      status: "pending",
      questionDetail: {
        questionType: "choice",
        promptText:
          "次の英文の空欄に入る最も適切な語句を選びなさい。\nThis is the library (   ) I often study after school.",
        choices: ["1. which", "2. where", "3. who", "4. what"],
        screenshotBase64: makeSvgBase64(
          "Webテスト：英語コミュニケーションII",
          "This is the library (   ) I often study after school.",
          "#0d9488"
        ),
      },
    },
    {
      id: "demo-questionnaire-1",
      category: "questionnaire",
      title: "2学期 進路希望・学習時間アンケート",
      subjectOrGroup: "2年3組 ホームルーム",
      dueDate: "2026-12-08 17:00",
      url: "https://platform.classi.jp/questionnaire#/reply/list",
      status: "pending",
      questionDetail: {
        questionType: "text",
        promptText:
          "今学期の自宅学習における1日あたりの平均学習時間と、次学期に向けて重点的に取り組みたい教科・目標を簡潔に記入してください。",
        screenshotBase64: makeSvgBase64(
          "アンケート：2学期 進路希望・学習時間",
          "自宅学習の平均時間と次学期の目標を記入してください",
          "#7c3aed"
        ),
      },
    },
  ];
}

export function getDemoSolutionFallback(task: ClassiTask): AISolution {
  if (task.id === "demo-training-1") {
    return {
      answer: "2. x = 2 のとき 最小値 3",
      explanation:
        "平方完成すると y = (x - 2)² + 3 となります。定義域 0 ≦ x ≦ 3 に頂点 x = 2 が含まれるため、x = 2 のとき最小値 3 をとります。",
      confidence: "高",
      usedDemoFallback: true,
    };
  }
  if (task.id === "demo-webtest-1") {
    return {
      answer: "2. where",
      explanation:
        "先行詞 the library は場所を表し、後ろの文 I often study after school が完全な文（in the library の役割）になっているため、関係副詞 where が適切です。",
      confidence: "高",
      usedDemoFallback: true,
    };
  }
  return {
    answer:
      "1日あたり約2時間学習しています。次学期は数学の応用問題演習と英語の長文読解を重点的に強化したいです。",
    explanation:
      "アンケート記述形式のため、一般的な高校生の学習目標として簡潔かつ前向きな回答例を作成しました。必要に応じてご自身の状況に合わせて編集してください。",
    confidence: "中",
    usedDemoFallback: true,
  };
}

export function createDemoSubmissionScreenshot(task: ClassiTask): string {
  return makeSvgBase64(
    `提出完了: ${task.title}`,
    `回答内容「${task.aiSolution?.answer ?? ""}」で送信しました`,
    "#16a34a"
  );
}
