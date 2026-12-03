import type { Page } from "playwright";
import { emitProgress } from "@/lib/sessionStore";
import { ClassiTask } from "@/lib/types";
import { CLASSI_SELECTORS, CLASSI_URLS } from "./selectors";

export async function scanGroupTasks(
  page: Page,
  sessionId: string
): Promise<ClassiTask[]> {
  emitProgress(sessionId, {
    step: "group",
    message: "校内グループを確認中…",
    progress: 78,
    level: "info",
  });

  const tasks: ClassiTask[] = [];

  try {
    await page.goto(CLASSI_URLS.groupTop, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(2000);

    const posts = page.locator(CLASSI_SELECTORS.group.postItem);
    const count = await posts.count();

    for (let i = 0; i < count; i++) {
      const post = posts.nth(i);
      const text = (await post.innerText().catch(() => "")).trim();
      if (!text) continue;

      const needsAction =
        text.includes("未提出") ||
        text.includes("未回答") ||
        text.includes("提出期限");
      if (!needsAction) continue;

      const linkEl = post.locator("a").first();
      const href = (await linkEl.getAttribute("href").catch(() => null)) || CLASSI_URLS.groupTop;
      const fullUrl = href.startsWith("http")
        ? href
        : new URL(href, CLASSI_URLS.groupTop).toString();

      const title =
        (await post.locator(CLASSI_SELECTORS.group.title).first().textContent().catch(() => ""))?.trim() ||
        text.split("\n")[0] ||
        "校内グループ課題";
      const groupName =
        (await post.locator(CLASSI_SELECTORS.group.groupName).first().textContent().catch(() => ""))?.trim() ||
        "校内グループ";
      const dueDate =
        (await post.locator(CLASSI_SELECTORS.group.dueDate).first().textContent().catch(() => ""))?.trim() ||
        "期限未設定";

      tasks.push({
        id: `group-${tasks.length + 1}`,
        category: "group",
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
    step: "group",
    message: `校内グループの確認が完了しました（未提出: ${tasks.length}件）`,
    progress: 86,
    level: "success",
  });

  return tasks;
}
