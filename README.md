# Classi Auto Assistant

Classi の ID とパスワードを入力するだけで、ログインから未提出課題のスキャン、Google Gemini API による解答生成、確認・提出までを一貫してサポートする Next.js 製 Web アプリケーションです。

## 主な機能

- **一括スキャン**:
  - 学習トレーニング (`https://training.classi.jp/student` / 月別一覧)
  - Webテスト (`https://platform.classi.jp/webtest/#/exam`)
  - 校内グループ (`https://platform.classi.jp/group2/`)
  - アンケート (`https://platform.classi.jp/questionnaire#/reply/list`)
- **リアルタイム進捗表示**: SSE (Server-Sent Events) でログイン・巡回・提出状況をリアルタイム表示。
- **マルチモーダル AI 解答生成 (`@google/genai`)**: 設問文・選択肢だけでなく問題画面のスクリーンショット画像も Gemini API に渡し、解答・解説・確信度（高/中/低）を構造化 JSON で生成。
- **2つの実行モード**:
  - **確認モード（推奨）**: AI の解答・解説を確認し、必要に応じて編集してから提出。
  - **自動提出モード**: 解答生成後、そのままフォーム入力・提出まで自動実行。
- **手動認証フォールバック**: 学校指定の Google / Microsoft SSO や 2段階認証が必要な場合、ヘッドレスモードを OFF (`headless: false`) にしてブラウザ上で手動ログイン可能。
- **デモモード**: Classi アカウントを使わずに、モック課題データで「課題一覧取得 → AI解答生成 → 確認・提出完了」までを体験可能。

## ディレクトリ構成

```text
src/
├── app/
│   ├── page.tsx                      # 1画面完結型メインUI
│   └── api/
│       ├── session/                  # start / status (SSE) / logout
│       └── tasks/                    # solve (Gemini) / submit (Playwright)
├── automation/classi/                # Playwright 自動操作（ページ別分離）
│   ├── selectors.ts                  # セレクタ一元管理
│   ├── browserManager.ts
│   ├── login.ts
│   ├── training.ts
│   ├── webtest.ts
│   ├── group.ts
│   ├── questionnaire.ts
│   └── taskSolverRunner.ts
├── lib/
│   ├── gemini.ts                     # @google/genai 連携
│   ├── sessionStore.ts               # メモリ内セッション管理
│   ├── logger.ts                     # パスワードマスク付きロガー
│   ├── demoData.ts                   # デモ用モックデータ
│   └── types.ts
└── components/                       # UI コンポーネント
```

## セットアップ & 起動手順

### 1. 依存パッケージのインストール

```bash
npm install
npx playwright install chromium
```

### 2. 環境変数の設定

`.env.example` をコピーして `.env.local` を作成し、Google Gemini API キーを設定してください。

```bash
cp .env.example .env.local
```

`.env.local`:

```env
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-2.5-flash
```

> **補足**: `GEMINI_API_KEY` を設定しなくても、**デモモード** ではフォールバック解答を使って全フローの動作確認が可能です。

### 3. 開発サーバーの起動

```bash
npm run dev
```

ブラウザで `http://localhost:3000` を開いて利用してください。

## 常時稼働（24時間利用・スマホからのアクセス）のためのデプロイ手順

Antigravity のプレビューURL（`trycloudflare.com`）は開発中の一時トンネルのため、Antigravity を閉じると接続できなくなります（`Error 1033`）。  
**Antigravity を閉じた状態でもスマホやPCからいつでも使えるようにするには**、この GitHub リポジトリを Docker 対応のクラウドホスティング（Render / Railway など）にデプロイしてください。

### Render でのデプロイ手順（`render.yaml` 同梱済み）

1. [Render](https://render.com/) に GitHub アカウントでログインします。
2. **New +** → **Blueprint**（または **Web Service**）を選択し、`r1023kihara-rgb/classi-auto-assistant` を連携します。
3. 環境変数 `GEMINI_API_KEY` にご自身の Gemini API キーを入力してデプロイします。
4. 発行された `https://xxxx.onrender.com` の URL にアクセスすると、Antigravity を閉じていても 24 時間利用できます。

> **注意**: Render の Free プランでは一定時間アクセスがないとスリープするため、最初のアクセス時に起動まで 30〜60 秒かかる場合があります。また、メモリ使用量の大きい Playwright 巡回を安定して動かす場合は Starter プラン以上または Railway の利用を推奨します。

## セキュリティ・利用上の注意

- 入力された Classi ID・パスワードはサーバーのメモリ上（セッション単位）でのみ保持され、データベースやログファイルには一切保存されません。またログ出力時には自動的にマスクされます。
- 本ツールはご自身のアカウント管理のもとで利用してください。
- AI による解答は誤りを含む可能性があるため、提出前の確認を推奨します。