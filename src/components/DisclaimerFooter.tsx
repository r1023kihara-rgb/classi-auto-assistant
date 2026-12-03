import { AlertTriangle } from "lucide-react";

export function DisclaimerFooter() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white py-5">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="flex flex-col gap-2 rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs text-amber-900 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <div className="space-y-0.5">
              <p className="font-medium">
                本ツールはご自身のアカウント管理のもとで利用してください。
              </p>
              <p className="text-amber-800">
                AIによる解答は誤りを含む可能性があるため、提出前の確認を推奨します。入力されたID・パスワードはサーバーに保存されません。
              </p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
