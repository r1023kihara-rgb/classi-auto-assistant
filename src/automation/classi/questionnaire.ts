import type { Page } from "playwright";
import { emitProgress } from "@/lib/sessionStore";
import { ClassiTask } from "@/lib/types";
import { CLASSI_SELECTORS, CLASSI_URLS } from "./selectors";

export async function scanQuestionnaireTasks(
  page: Page,
  sessionId: string
): Promise<ClassiTask[]> {
  emitProgress(sessionId, {
    step: "questionnaire",
    message: "アンケートを確認中…",
    progress: 90,
    level: "info",
  });

  const tasks: ClassiTask[] = [];

  try {
    await page.goto(CLASSI_URLS.questionnaireList, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(2000);

    const rows = page.locator(CLASSI_SELECTORS.questionnaire.itemRow);
    const count = await rows.count();

    for (let i = 0; i < count; i++) {
      const row = rows.nth(i);
      const text = (await row.innerText().catch(() => "")).trim();
      if (!text) continue;

      const isUnanswered =
        text.includes("未回答") ||
        text.includes("回答する") ||
        text.includes("未提出");
      if (!isUnanswered) continue;

      const linkEl = row.locator("a").first();
      const href =
        (await linkEl.getAttribute("href").catch(() => null)) ||
        CLASSI_URLS.questionnaireList;
      const fullUrl = href.startsWith("http")
        ? href
        : new URL(href, CLASSI_URLS.questionnaireList).toString();

      const title =
        (await row.locator(CLASSI_SELECTORS.questionnaire.title).first().textContent().catch(() => ""))?.trim() ||
        text.split("\n")[0] ||
        "アンケート";
      const groupName =
        (await row.locator(CLASSI_SELECTORS.questionnaire.groupName).first().textContent().catch(() => ""))?.trim() ||
        "アンケート";
      const dueDate =
        (await row.locator(CLASSI_SELECTORS.questionnaire.dueDate).first().textContent().catch(() => ""))?.trim() ||
        "期限未設定";

      tasks.push({
        id: `questionnaire-${tasks.length + 1}`,
        category: "questionnaire",
        title,
        subjectOrGroup: groupName,
        dueDate,
        url: fullUrl,
        status: "pending",
      });
    }
  } catch {
    // Gracefully return collected items
  }

  emitProgress(sessionId, {
    step: "questionnaire",
    message: `アンケートの確認が完了しました（未回答: ${tasks.length}件）`,
    progress: 98,
    level: "success",
  });

  return tasks;
}
