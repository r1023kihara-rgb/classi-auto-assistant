import { GoogleGenAI, Type } from "@google/genai";
import { getDemoSolutionFallback } from "./demoData";
import { safeLog } from "./logger";
import { AISolution, ClassiTask, ConfidenceLevel } from "./types";

const MODEL_NAME = process.env.GEMINI_MODEL || "gemini-2.5-flash";

function parseBase64DataUrl(dataUrl?: string): { mimeType: string; data: string } | null {
  if (!dataUrl) return null;
  const match = dataUrl.match(/^data:(image\/(png|jpeg|jpg|webp));base64,(.+)$/i);
  if (!match) return null;
  return {
    mimeType: match[1].toLowerCase() === "image/jpg" ? "image/jpeg" : match[1].toLowerCase(),
    data: match[3],
  };
}

export async function solveTaskWithGemini(
  task: ClassiTask,
  demoMode: boolean
): Promise<AISolution> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "your_gemini_api_key_here") {
    if (demoMode) {
      safeLog("warn", "GEMINI_API_KEY is not set; using demo fallback solution.");
      return getDemoSolutionFallback(task);
    }
    throw new Error(
      "GEMINI_API_KEY が設定されていません。.env.local に有効な API キーを設定してください。"
    );
  }

  const ai = new GoogleGenAI({ apiKey });
  const detail = task.questionDetail;
  const choicesText =
    detail?.choices && detail.choices.length > 0
      ? `\n選択肢:\n${detail.choices.join("\n")}`
      : "";

  const prompt = `あなたは日本の高校・中学校の学習支援を行う優秀なチューターです。
以下の Classi の課題・テスト・アンケートに対する最適な解答を作成してください。

カテゴリ: ${task.category}
タイトル: ${task.title}
教科/グループ: ${task.subjectOrGroup}
設問形式: ${detail?.questionType === "choice" ? "選択式" : "記述式"}
設問文:
${detail?.promptText || "(設問文が取得できなかったため、添付のスクリーンショット画像を参照してください)"}
${choicesText}

指示:
- 選択式の場合は、最も適切な選択肢の番号とテキスト（例: "2. where"）を answer に記載してください。
- 記述式の場合は、そのまま提出できる自然な日本語または英語の解答文を answer に記載してください。
- explanation には解答の根拠や簡潔な解説を記載してください。
- confidence は "高" / "中" / "低" のいずれかを返してください。`;

  const contents: Array<
    string | { inlineData: { mimeType: string; data: string } }
  > = [prompt];

  const imagePart = parseBase64DataUrl(detail?.screenshotBase64);
  if (imagePart) {
    contents.push({
      inlineData: {
        mimeType: imagePart.mimeType,
        data: imagePart.data,
      },
    });
  }

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            answer: {
              type: Type.STRING,
              description: "提出用の解答内容",
            },
            explanation: {
              type: Type.STRING,
              description: "簡潔な解説・根拠",
            },
            confidence: {
              type: Type.STRING,
              enum: ["高", "中", "低"],
              description: "解答の確信度",
            },
          },
          required: ["answer", "explanation", "confidence"],
        },
      },
    });

    const rawText = response.text;
    if (!rawText) {
      throw new Error("Gemini API から空のレスポンスが返されました。");
    }

    const parsed = JSON.parse(rawText) as {
      answer: string;
      explanation: string;
      confidence: ConfidenceLevel;
    };

    return {
      answer: parsed.answer,
      explanation: parsed.explanation,
      confidence: parsed.confidence,
    };
  } catch (error) {
    const errMsg = error instanceof Error ? error.message : String(error);
    safeLog("error", `Gemini API error: ${errMsg}`);
    if (demoMode) {
      return getDemoSolutionFallback(task);
    }
    throw new Error(`AI解答の生成に失敗しました: ${errMsg}`);
  }
}
