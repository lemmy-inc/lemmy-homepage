# lemmyinc.com

株式会社lemmy / lemmy, Inc. のコーポレートサイト（v4「Tokyo editorial」デザイン）。8言語の静的プリレンダー HTML を Node.js のジェネレーターで書き出し、リポジトリ直下をそのまま配信します。

## ルート

| URL | 言語 | 備考 |
| --- | --- | --- |
| `/` | English | `hreflang="x-default"`、canonical は `https://lemmyinc.com/` |
| `/en/` `/ja/` `/ko/` `/zh-hans/` `/zh-hant/` `/fr/` `/de/` `/es/` | 各言語 | すべて自己参照 canonical と相互 hreflang |
| `/robots.txt` `/sitemap.xml` `/llms.txt` `/llms-full.txt` | — | ビルドで生成 |
| `/404.html` | EN + JA | `noindex` |

旧 URL `/growth`・`/growth/`・`/growth.html` は `vercel.json` で `/` へ 301 転送します。

## ファイル構成

| パス | 役割 |
| --- | --- |
| `src/schema.mjs` | Valibot の SSoT スキーマ（全ロケールの必須項目）と禁止語リスト `BANNED` |
| `src/site.mjs` | 会社の事実（社名・代表・所在地・設立・メール）とロケール一覧 |
| `src/locales.mjs` | 8言語の文面。日本語は承認済み v4 の文面そのまま |
| `src/build.mjs` | HTML・JSON-LD・robots・sitemap・llms を生成 |
| `src/verify.mjs` | `npm run verify` の機械検証 |
| `assets/styles.css` / `assets/app.js` | すべての CSS / JS（インライン style・script・イベント属性はゼロ） |
| `assets/images/` | CC0 写真 5 枚の原本と WebP / JPEG 最適化版（`IMAGE_LICENSES.md`） |
| `scripts/optimize-images.py` | 写真の最適化（Pillow） |
| `scripts/e2e-verify.mjs` | ヘッドレス Chrome での E2E 検証とスクリーンショット |
| `vercel.json` | CSP3 などのセキュリティヘッダと旧 URL の転送 |

## 文面を直すとき

1. `src/locales.mjs` を直します。1言語だけでなく、8言語すべてを同じ意味にそろえます。
2. 会社の事実は `src/site.mjs` だけに書きます。条件・数字・実績・取引先名は載せません。問い合わせはメールで受けます。
3. Q&A は各言語 4 問です。ページの `<details>` と JSON-LD の `FAQPage` は同じデータから作られます。
4. `npm run build` → `npm run verify` → `npm run e2e` を通します。

禁止語は `src/schema.mjs` の `BANNED` が正本です。ロケールに入れるとビルドが止まり、生成物やリポジトリ内のテキストに入ると `npm run verify` が失敗します。

## コマンド

```sh
npm install                 # valibot（devDependency）
npm run images              # 写真を差し替えたときだけ（python3 + Pillow）
npm run build               # HTML ほかを生成
npm run verify              # スキーマ・禁止語・hreflang・canonical・JSON-LD/FAQ 一致・robots・sitemap・llms・DOM シンク・ヘッダ
npm run e2e                 # Chrome で 9 ルート × 1440/390px、操作テスト、スクリーンショット
python3 /workspace/lemmy-hub/bin/security-audit.py   # 公開前に Exit 0 必須
```

`scripts/e2e-verify.mjs` はローカル HTTP サーバーに `vercel.json` のヘッダ（CSP を含む）をそのまま付けて配信し、CSP 違反・コンソールエラー・画像切れ・横はみ出しを検出します。スクリーンショットは `/workspace/lemmy-outbound/website-visual-concepts/prod-verify/` に保存します。Chrome の場所が違う場合は `CHROME=/path/to/chrome npm run e2e`。

## セキュリティ

`docs/SECURITY_HARDENING_STANDARD.md`（lemmy-hub）に従います。`script-src 'self'`（`'unsafe-inline'` / `'unsafe-eval'` なし）、`style-src` もインライン不可です。JSON-LD は実行されないデータブロックなので CSP の許可は不要です。JS では `innerHTML` などの HTML シンクを使わず、`textContent` と属性だけを操作します。

## 公開

本番の自動反映は未設定です。公開担当者が差分を確認してから反映してください。生成物（`index.html` など）はコミット対象なので、ビルドなしでも配信できます。
