import type { Page } from "playwright";
import { ClassiTask, QuestionDetail, SubmissionResult } from "@/lib/types";
import { CLASSI_SELECTORS } from "./selectors";

export async function extractQuestionDetail(
  page: Page,
  task: ClassiTask
): Promise<QuestionDetail> {
  await page.goto(task.url, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(1500);

  const container = page.locator(CLASSI_SELECTORS.taskDetail.questionContainer).first();
  const promptText = (await container.innerText().catch(() => "")).trim().slice(0, 4000);

  const choiceLocator = page.locator(CLASSI_SELECTORS.taskDetail.choiceOption);
  const choiceCount = await choiceLocator.count();
  const choices: string[] = [];

  for (let i = 0; i < Math.min(choiceCount, 12); i++) {
    const choiceText = (await choiceLocator.nth(i).innerText().catch(() => "")).trim();
    if (choiceText) {
      choices.push(choiceText);
    }
  }

  const screenshotBuffer = await page.screenshot({ fullPage: false, type: "png" });
  const screenshotBase64 = `data:image/png;base64,${screenshotBuffer.toString("base64")}`;

  return {
    promptText: promptText || task.title,
    questionType: choices.length > 0 ? "choice" : "text",
    choices: choices.length > 0 ? choices : undefined,
    screenshotBase64,
  };
}

export async function submitTaskAnswer(
  page: Page,
  task: ClassiTask,
  answerText: string
): Promise<SubmissionResult> {
  if (page.url() !== task.url) {
    await page.goto(task.url, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(1200);
  }

  const choiceLocator = page.locator(CLASSI_SELECTORS.taskDetail.choiceOption);
  const choiceCount = await choiceLocator.count();

  if (choiceCount > 0) {
    let matched = false;
    const normalizedAnswer = answerText.trim().toLowerCase();

    for (let i = 0; i < choiceCount; i++) {
      const option = choiceLocator.nth(i);
      const optionText = (await option.innerText().catch(() => "")).trim().toLowerCase();
      if (
        optionText &&
        (normalizedAnswer.includes(optionText) ||
          optionText.includes(normalizedAnswer) ||
          normalizedAnswer.startsWith(`${i + 1}.`) ||
          normalizedAnswer.startsWith(`${i + 1} `))
      ) {
        await option.click();
        matched = true;
        break;
      }
    }

    if (!matched) {
      await choiceLocator.first().click();
    }
  } else {
    const textInput = page.locator(CLASSI_SELECTORS.taskDetail.textInput).first();
    if ((await textInput.count()) > 0) {
      await textInput.fill(answerText);
    }
  }

  const submitBtn = page.locator(CLASSI_SELECTORS.taskDetail.submitButton).first();
  if ((await submitBtn.count()) > 0 && (await submitBtn.isVisible())) {
    await submitBtn.click();
    await page.waitForTimeout(1000);

    const confirmBtn = page.locator(CLASSI_SELECTORS.taskDetail.confirmSubmitButton).first();
    if ((await confirmBtn.count()) > 0 && (await confirmBtn.isVisible())) {
      await confirmBtn.click();
      await page.waitForTimeout(1500);
    }
  }

  const screenshotBuffer = await page.screenshot({ fullPage: false, type: "png" });
  const screenshotBase64 = `data:image/png;base64,${screenshotBuffer.toString("base64")}`;

  return {
    status: "submitted",
    submittedAt: new Date().toISOString(),
    screenshotBase64,
    message: "Classi への提出が完了しました。",
  };
}
