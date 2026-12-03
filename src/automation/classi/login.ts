import type { Page } from "playwright";
import { emitProgress } from "@/lib/sessionStore";
import { safeLog } from "@/lib/logger";
import { CLASSI_SELECTORS, CLASSI_URLS } from "./selectors";

export class ClassiAuthError extends Error {
  constructor(
    public readonly code: "INVALID_CREDENTIALS" | "CAPTCHA_OR_2FA" | "TIMEOUT" | "NETWORK",
    public readonly title: string,
    public readonly detail: string,
    public readonly suggestion: string
  ) {
    super(title);
  }
}

export async function loginToClassi(params: {
  page: Page;
  sessionId: string;
  classiId: string;
  password: string;
  headless: boolean;
}): Promise<void> {
  const { page, sessionId, classiId, password, headless } = params;

  emitProgress(sessionId, {
    step: "login",
    message: "Classi ログインページへ接続中…",
    progress: 10,
    level: "info",
  });

  try {
    await page.goto(CLASSI_URLS.login, { waitUntil: "domcontentloaded" });
  } catch (error) {
    throw new ClassiAuthError(
      "NETWORK",
      "Classi に接続できませんでした",
      error instanceof Error ? error.message : String(error),
      "インターネット接続や Classi の稼働状況を確認して、再度お試しください。"
    );
  }

  // Check for CAPTCHA immediately
  const hasCaptcha = (await page.locator(CLASSI_SELECTORS.login.captchaFrame).count()) > 0;
  if (hasCaptcha) {
    if (headless) {
      throw new ClassiAuthError(
        "CAPTCHA_OR_2FA",
        "CAPTCHA / ボット認証が検出されました",
        "自動ログイン中に認証チャレンジが表示されました。",
        "「手動認証フォールバック（ヘッドレスOFF）」を有効にして、ブラウザ上で手動ログインしてください。"
      );
    }
    emitProgress(sessionId, {
      step: "login",
      message: "認証画面が表示されました。ブラウザ上で手動認証を完了してください（最大120秒待機）…",
      progress: 18,
      level: "warning",
    });
    await page.waitForURL((url) => !url.href.startsWith(CLASSI_URLS.login), {
      timeout: 120000,
    });
    return;
  }

  try {
    const idInput = page.locator(CLASSI_SELECTORS.login.idInput).first();
    await idInput.waitFor({ state: "visible", timeout: 15000 });
    await idInput.fill(classiId);

    const nextBtn = page.locator(CLASSI_SELECTORS.login.nextButton).first();
    if (await nextBtn.isVisible()) {
      await nextBtn.click();
    }

    // Check if redirected to external SSO (Google / Microsoft)
    await page.waitForTimeout(1500);
    const currentUrl = page.url();
    if (
      currentUrl.includes("accounts.google.com") ||
      currentUrl.includes("login.microsoftonline.com")
    ) {
      if (headless) {
        throw new ClassiAuthError(
          "CAPTCHA_OR_2FA",
          "学校指定の外部認証（Google / Microsoft）が必要です",
          `認証先 URL にリダイレクトされました: ${new URL(currentUrl).hostname}`,
          "「手動認証フォールバック（ヘッドレスOFF）」をオンにして再実行し、開いたブラウザで認証を完了してください。"
        );
      }

      emitProgress(sessionId, {
        step: "login",
        message: "Google / Microsoft 認証画面が開きました。ブラウザでログインを完了してください…",
        progress: 22,
        level: "warning",
      });

      await page.waitForURL(
        (url) =>
          url.hostname.endsWith("classi.jp") && !url.href.startsWith(CLASSI_URLS.login),
        { timeout: 120000 }
      );
      return;
    }

    // Standard Classi password step
    const pwInput = page.locator(CLASSI_SELECTORS.login.passwordInput).first();
    await pwInput.waitFor({ state: "visible", timeout: 15000 });
    await pwInput.fill(password);

    const submitBtn = page.locator(CLASSI_SELECTORS.login.submitButton).first();
    await submitBtn.click();

    await page.waitForTimeout(2000);

    // Check for login error banner
    const errorEl = page.locator(CLASSI_SELECTORS.login.errorBanner).first();
    if ((await errorEl.count()) > 0 && (await errorEl.isVisible())) {
      const errorText = (await errorEl.textContent())?.trim() || "ID またはパスワードが正しくありません。";
      throw new ClassiAuthError(
        "INVALID_CREDENTIALS",
        "Classi ID またはパスワードが正しくありません",
        errorText,
        "入力した Classi ID とパスワードを確認して再度お試しください。"
      );
    }

    // Check if still on login page or 2FA prompt appeared
    const postUrl = page.url();
    if (postUrl.startsWith(CLASSI_URLS.login)) {
      const bodyText = await page.locator("body").innerText().catch(() => "");
      if (bodyText.includes("認証コード") || bodyText.includes("2段階")) {
        if (headless) {
          throw new ClassiAuthError(
            "CAPTCHA_OR_2FA",
            "2段階認証が求められました",
            "Classi から追加の認証コード入力が要求されています。",
            "「手動認証フォールバック（ヘッドレスOFF）」を有効にして手動で認証を完了してください。"
          );
        }
        emitProgress(sessionId, {
          step: "login",
          message: "2段階認証を入力してください（最大120秒待機）…",
          progress: 24,
          level: "warning",
        });
        await page.waitForURL((url) => !url.href.startsWith(CLASSI_URLS.login), {
          timeout: 120000,
        });
      }
    }

    emitProgress(sessionId, {
      step: "login",
      message: "Classi へのログインに成功しました。",
      progress: 28,
      level: "success",
    });
  } catch (error) {
    if (error instanceof ClassiAuthError) {
      throw error;
    }
    const msg = error instanceof Error ? error.message : String(error);
    safeLog("error", `Login failed: ${msg}`, [password]);

    if (msg.toLowerCase().includes("timeout")) {
      throw new ClassiAuthError(
        "TIMEOUT",
        "ログイン処理がタイムアウトしました",
        "Classi の応答に時間がかかりすぎています。",
        "しばらく待ってから再実行するか、ヘッドレスOFFモードで画面を確認してください。"
      );
    }

    throw new ClassiAuthError(
      "INVALID_CREDENTIALS",
      "ログイン処理中にエラーが発生しました",
      msg,
      "ID・パスワードや学校の認証方式を確認してください。"
    );
  }
}
