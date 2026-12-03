import type { Page } from "playwright";
import { emitProgress } from "@/lib/sessionStore";
import { ClassiTask } from "@/lib/types";
import { CLASSI_SELECTORS, CLASSI_URLS } from "./selectors";

export async function scanWebtestTasks(
  page: Page,
  sessionId: string
): Promise<ClassiTask[]> {
  emitProgress(sessionId, {
    step: "webtest",
    message: "Webテスト（未解答テスト）を確認中…",
    progress: 60,
    level: "info",
  });

  const tasks: ClassiTask[] = [];

  try {
    await page.goto(CLASSI_URLS.webtestExam, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(2000);

    const rows = page.locator(CLASSI_SELECTORS.webtest.examRow);
    const count = await rows.count();

    for (let i = 0; i < count; i++) {
      const row = rows.nth(i);
      const text = (await row.innerText().catch(() => "")).trim();
      if (!text) continue;

      const isUnanswered =
        text.includes("未解答") ||
        text.includes("受験する") ||
        text.includes("未提出");
      if (!isUnanswered) continue;

      const linkEl = row.locator("a").first();
      const href = (await linkEl.getAttribute("href").catch(() => null)) || CLASSI_URLS.webtestExam;
      const fullUrl = href.startsWith("http")
        ? href
        : new URL(href, CLASSI_URLS.webtestExam).toString();

      const title =
        (await row.locator(CLASSI_SELECTORS.webtest.title).first().textContent().catch(() => ""))?.trim() ||
        text.split("\n")[0] ||
        "Webテスト";
      const subject =
        (await row.locator(CLASSI_SELECTORS.webtest.subject).first().textContent().catch(() => ""))?.trim() ||
        "Webテスト";
      const dueDate =
        (await row.locator(CLASSI_SELECTORS.webtest.dueDate).first().textContent().catch(() => ""))?.trim() ||
        "期限未設定";

      tasks.push({
        id: `webtest-${tasks.length + 1}`,
        category: "webtest",
        title,
        subjectOrGroup: subject,
        dueDate,
        url: fullUrl,
        status: "pending",
      });
    }
  } catch {
    // Gracefully return collected items
  }

  emitProgress(sessionId, {
    step: "webtest",
    message: `Webテストの確認が完了しました（未解答: ${tasks.length}件）`,
    progress: 72,
    level: "success",
  });

  return tasks;
}
