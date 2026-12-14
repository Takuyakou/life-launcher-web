# Life Launcher Web

「メールを整理する」を「1通だけ返す」に。Life Launcher は、やりたいことをすぐ始められる大きさにして、タイマーと一緒に必要なアプリや資料を開く Windows アプリです。このリポジトリには、紹介サイトとブラウザで操作できるデモが入っています。

**[ブラウザで試す](https://life-launcher-web.takuyakou.workers.dev/#demo)**　・　[Windows版を入手](https://github.com/Takuyakou/life-launcher/releases/latest)　・　[アプリ本体のリポジトリ](https://github.com/Takuyakou/life-launcher)

<img src="docs/screenshots/web-demo-landing.png" alt="夕暮れの山並みを背景にした Life Launcher のトップ画面" width="100%">

## まずは10秒で、ひとつ終えてみる

1. 「今日の3件」から、気になる一手を選びます。最初は「メールを1通だけ返す」が選ばれています。
2. 「5分で始める」を押します。デモは **30倍速が初期設定** なので、約10秒で「おつかれさまでした。」が開きます。実際の時間で試すときはデモ上部の「30倍速」をオフにします。
3. 「ここで終わる」を押すと「今日の3件」に完了の印が付きます。「記録」で取り組んだ時間を確認できます。もう少し続けたいときは「5分続ける」を選べます。

<img src="docs/screenshots/web-v2-demo.png" alt="操作デモ。今やる一手、今日の3件、次の一手とやりたいこと、辞書を同じ画面で試せます" width="100%">

## こんな操作も試せます

| やりたいこと | 操作 |
| --- | --- |
| 別の一手に替える | 「次の一手」か「やりたいこと」で「＋ 今日へ」を押します。3件が埋まっている場合は、完了済みとタイマー使用中の一手を除いて入れ替えられます。 |
| 候補の順番を変える | 行の左端のつまみをドラッグするか、行にフォーカスして `Shift` + `↑` / `↓` を押します。並べ替えはタブごとに独立しています。 |
| 時間を変える | 中央カードの「25分」を上下にドラッグするか、クリックして分数を選びます。時間を決めないときは「計測」を使います。 |
| 作業メモを見る | 「手順書」からサンプルを開きます。見出しでの移動、本文検索、Markdown の編集を試せます。 |
| 記事をまとめる | 手順書の一覧から「あとで読む」を開きます。お気に入りや絞り込み、サンプルリンクの取り込みを試せます。 |
| 景色を変える | トップの左右ボタンで山・海・街を切り替えます。デモの中央カードにも同じ景色が表示されます。 |

<details>
<summary>手順書とクリップ集の画面を見る</summary>

### 手順書
<img src="docs/screenshots/web-v2-guide.png" alt="メールの返信手順とページ内の目次" width="100%">

### クリップ集
<img src="docs/screenshots/web-v2-clips.png" alt="あとで読むにまとめたサンプル記事と画像" width="100%">

</details>

## 入力した内容はどうなる？

新しいデモの変更はページ内だけで有効です。**再読み込みか「リセット」で元に戻ります。** アプリや資料を開く動作は画面上の演出です。クリップ集に貼り付けた URL にはアクセスせず、サンプル記事を表示します。入力をサーバーに送る処理やアクセス解析、ログインはありません。

Windows版の対応環境は Windows 10 / 11（x64）です。実際のアプリやファイルを開いて使う場合は [Windows版の配布ページ](https://github.com/Takuyakou/life-launcher/releases/latest) をご覧ください。

### 以前のデモを使っていた方へ

フッターの「旧デモ」から、以前と同じブラウザで保存したデータを開けます。新しいデモは旧デモの保存内容を読み書きしません。

[旧デモ](https://life-launcher-web.takuyakou.workers.dev/classic/#screen) では「次はここから」「まとめて取り込む」「今日の3件から外す」などを試せます。入力・選択・記録はこのブラウザの中に保存します。今日の3件は日付が変わっても自動ではリセットされません。実行中・一時停止中・満了未確定のタイマーは再読み込みで待機状態に戻ります。

## ローカルで動かす

CI と同じ Node.js 24 と npm を使います。

```powershell
npm.cmd ci
npm.cmd run dev
```

[新しいデモ](http://127.0.0.1:4173/) と [旧デモ](http://127.0.0.1:4173/classic/) を同じサーバーで確認できます。

| 場所 | 内容 |
| --- | --- |
| `index.html`、`src/web/` | 紹介ページ、景色、タイマー、候補一覧と記録 |
| `src/web/guide/` | 必要なときに読み込む手順書とクリップ集。Markdown は marked で変換し、DOMPurify で表示できる要素を制限します。 |
| `classic/index.html`、`src/main.tsx` | React と TypeScript で作られた旧デモ |
| `public/_headers` | 本番のコンテンツセキュリティポリシーと配信用ヘッダー |
| `tests/e2e/web-v2.spec.ts`、`tests/visual/web-v2.spec.ts` | 新しいデモの操作と画面幅ごとの検証 |

### 検証

開発サーバーを止めてから実行します。初回は Playwright 用の Chromium もインストールします。

```powershell
npx.cmd playwright install chromium
npm.cmd run public:check
npm.cmd run lint
npm.cmd test
npm.cmd run build
$env:WEB11_PREVIEW = "1"
npm.cmd run test:e2e
npm.cmd run test:visual
```

README と共有用の画像を更新するには、ビルド後に `npm.cmd run preview` を起動し、別のターミナルで `npm.cmd run screenshot:og` を実行します。生成した `public/og-image.png` は次のビルドで配布物に入ります。

## 配信と利用条件

Cloudflare Workers + Static Assets で `dist/` を配信します。main へのマージ後、Git 連携により本番が更新されます。過去の仕様と検証記録は [docs](docs/README.md) にあります。

英字ロゴに Bricolage Grotesque（[SIL Open Font License 1.1](src/assets/fonts/OFL.txt)）を使用しています。

Source available for viewing. All rights reserved unless otherwise stated.
