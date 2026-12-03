import type { Page } from "playwright";
import { emitProgress } from "@/lib/sessionStore";
import { ClassiTask } from "@/lib/types";
import { CLASSI_SELECTORS, CLASSI_URLS } from "./selectors";

export async function scanTrainingTasks(
  page: Page,
  sessionId: string
): Promise<ClassiTask[]> {
  emitProgress(sessionId, {
    step: "training",
    message: "学習トレーニングを確認中…",
    progress: 40,
    level: "info",
  });

  const tasks: ClassiTask[] = [];
  const now = new Date();
  const urlsToVisit = [
    CLASSI_URLS.trainingTop,
    CLASSI_URLS.trainingMonthly(now.getFullYear(), now.getMonth() + 1),
  ];

  const seenUrls = new Set<string>();

  for (const targetUrl of urlsToVisit) {
    try {
      await page.goto(targetUrl, { waitUntil: "domcontentloaded" });
      await page.waitForTimeout(1500);

      const rows = page.locator(CLASSI_SELECTORS.training.taskRow);
      const count = await rows.count();

      for (let i = 0; i < count; i++) {
        const row = rows.nth(i);
        const text = (await row.innerText().catch(() => "")).trim();
        if (!text) continue;

        const isUnsubmitted =
          text.includes("未提出") ||
          text.includes("未完了") ||
          text.includes("未実施");
        if (!isUnsubmitted) continue;

        const linkEl = row.locator("a").first();
        const href = (await linkEl.getAttribute("href").catch(() => null)) || targetUrl;
        const fullUrl = href.startsWith("http")
          ? href
          : new URL(href, targetUrl).toString();

        if (seenUrls.has(fullUrl)) continue;
        seenUrls.add(fullUrl);

        const title =
          (await row.locator(CLASSI_SELECTORS.training.title).first().textContent().catch(() => ""))?.trim() ||
          text.split("\n")[0] ||
          "学習トレーニング課題";
        const subject =
          (await row.locator(CLASSI_SELECTORS.training.subject).first().textContent().catch(() => ""))?.trim() ||
          "学習トレーニング";
        const dueDate =
          (await row.locator(CLASSI_SELECTORS.training.dueDate).first().textContent().catch(() => ""))?.trim() ||
          "期限未設定";

        tasks.push({
          id: `training-${tasks.length + 1}`,
          category: "training",
          title,
          subjectOrGroup: subject,
          dueDate,
          url: fullUrl,
          status: "pending",
        });
      }
    } catch {
      // Continue to next URL if one view fails
    }
  }

  emitProgress(sessionId, {
    step: "training",
    message: `学習トレーニングの確認が完了しました（未提出: ${tasks.length}件）`,
    progress: 52,
    level: "success",
  });

  return tasks;
}
