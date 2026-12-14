import { marked } from "marked";
import DOMPurify from "dompurify";
import icons from "../icons.json";
export function initGuide(win, resetGuide) {
  const document = win.document;

  const $ = (s) => document.querySelector(s),
    all = (s) => Array.from(document.querySelectorAll(s)),
    esc = (s) =>
      String(s ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");
  const I = (name, n = 17) => icons[name]?.replace(/(width|height)="18"/g, '$1="' + n + '"') || "",
    B = (a, icon, title, cls = "ico", text = "", attrs = "") =>
      `<button class="${cls}" data-a="${a}" aria-label="${esc(title)}" ${text === title ? "" : 'data-tip="' + esc(title) + '"'} ${attrs}>${I(icon)}${text}</button>`;
  const menuItem = (a, ic, t, k = "") => B(a, ic, t, "", esc(t) + (k ? "<kbd>" + k + "</kbd>" : "")),
    more = (a, t) => B(a, "more", t);
  const folders = ["連絡", "買い物", "運動", "暮らし"],
    files = [],
    addDoc = (folder, name, md) => files.push({ id: "d" + files.length, folder, name, md });
  addDoc(
    0,
    "メールの返信.md",
    "# メールを1通だけ返す\n\n受信箱を開いたら、今日中に返したいメールを1通だけ選ぶ。\n\n## 用件を確認する\n\n**相手が知りたいこと**を先に確かめる。日程の相談なら、カレンダーを開いて空いている時間を探す。\n\n> 例　週末の待ち合わせ。土曜の午後なら何時に行ける？\n\n## 返事を書く\n\n- まず、行ける日と時間を書く。\n- 待ち合わせ場所を確認する。\n- 最後に、当日の連絡方法を添える。\n\n## 日程の候補を出す\n\n候補がいくつかあるときは、曜日と時間をセットで書く。\n\n| 曜日 | 空いている時間 |\n| --- | --- |\n| 土曜 | 14時から16時 |\n| 日曜 | 10時から12時 |\n\n## 送信前に見直す\n\n- [x] 宛先を確認した\n- [ ] 日付と曜日を見直した\n- [ ] 質問に答えた\n\n## 予定が決まったら\n\nカレンダーに時間と場所を入れる。",
  );
  addDoc(
    0,
    "待ち合わせのメモ.md",
    "# 待ち合わせのメモ\n\n## 日時と場所\n土曜の14時、駅の東口。\n\n## 雨の日\n駅ビルの1階で待ち合わせ。",
  );
  addDoc(0, "連絡先メモ.txt", "今週の連絡\n\n・図書館の予約を確認\n・友人に集合場所を送る");
  addDoc(
    1,
    "夕飯の買い物.md",
    "# 夕飯の買い物\n\n## 冷蔵庫を確認\n残っている食材から使う。\n\n## 買うもの\n- [ ] 玉ねぎ\n- [ ] じゃがいも\n- [ ] たまご",
  );
  addDoc(
    1,
    "日用品リスト.md",
    "# 日用品リスト\n\n## 台所\n- [ ] スポンジ\n- [ ] 食器用洗剤\n\n## 洗面所\n- [ ] 歯みがき粉",
  );
  addDoc(
    2,
    "筋トレのメモ.md",
    "# 筋トレを1セットする\n\n## 準備\nマットを敷いて、いつもの動画を開く。\n\n## 終わったら\nマットをしまう。",
  );
  addDoc(
    3,
    "朝のコーヒー.md",
    "# 朝のコーヒー\n\n一杯分の記録。\n\n## 準備\n豆を15g量り、お湯を250ml用意する。\n\n## 蒸らし\nお湯を少しだけ注いで30秒待つ。\n\n## 抽出\n中心から小さな円を描くように注ぐ。",
  );
  const firstDocs = files.length,
    art = (n = 0) => {
      const palettes = [
        ["#394f81", "#faaf83", "#fff1ac", "#3e405d", "#232e43", "#172236"],
        ["#40758b", "#bae1cb", "#fff4c9", "#437277", "#274c50", "#173a41"],
        ["#655993", "#ebc8b6", "#ffe8b0", "#725c7a", "#443e61", "#252840"],
        ["#183854", "#5d92aa", "#eef9dd", "#315875", "#183854", "#132638"],
      ];
      const [sky, base, sun, far, near, front] = palettes[n % 4],
        id = "u" + ++uid;
      let seed = 83 + n,
        rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647,
        sx = [528, 218, 410, 597][n % 4],
        sy = [119, 88, 87, 74][n % 4];
      let lines = "",
        trees = "",
        stars = "";
      for (let j = 0; j < 72; j++) {
        let y = 197 + rand() * 109,
          w = rand() * 50;
        lines += `<path d="M${j % 2 ? rand() * 770 : sx + (rand() - 0.5) * (y - 130)} ${y}h${w}" stroke="${j % 2 ? sky : sun}" stroke-opacity="${0.12 + rand() * 0.5}" stroke-width="${rand() * 2}"/>`;
      }
      for (let j = 0; j < 80; j++) {
        let x = rand() * 800,
          y = 269 + Math.sin(x / 185) * 36 + (x < 127 ? -44 : 0),
          h = (19 + rand() * 64) * (x > 200 && x < 640 ? 0.23 : 1);
        trees += `<path transform="translate(${x} ${y}) scale(${h / 90})" d="M-18 4l8-26h-6l9-23h-5L0-90l12 45H7l10 23h-6l9 26Z"/>`;
        stars += `<circle cx="${rand() * 800}" cy="${rand() * 128}" r="${rand() * 1.3}" fill="#fff" opacity=".57"/>`;
      }
      return `<svg class="art" viewBox="0 0 800 330" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${["夕映えの湖", "森と朝の湖", "薄明の山々", "月夜の湖"][n % 4]}"><defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset=".53" stop-color="${base}"/><stop offset="1" stop-color="${near}"/></linearGradient><radialGradient id="g${id}"><stop stop-color="${sun}" stop-opacity=".54"/><stop offset="1" stop-color="${sun}" stop-opacity="0"/></radialGradient></defs><path fill="url(#${id})" d="M0 0h800v330H0z"/>${stars}<circle fill="url(#g${id})" cx="${sx}" cy="${sy}" r="155"/><circle fill="${sun}" cx="${sx}" cy="${sy}" r="${n === 3 ? 25 : 44}"/><g fill="#ffe5bd" opacity=".3"><path d="M0 78l221-9 119 6-200 5zm442-22 191-4 132 4zm61 32 192-7 105 3v4z"/></g><path fill="${far}" opacity=".8" d="M0 116l125-27 34 14 32-4 114 51 28-10 49 27 65-31 35 11 96-35 96 17 43-30 83 15v79H0Z"/><path fill="${near}" d="M0 66l80 39 24-6 112 56 33-4 143 40H0zm800 18-118 58-37-7-116 44-66 13h337z"/><path fill="${front}" d="M0 167l196 32-196 14zm800-25-196 51 196 6z"/>${lines}<g fill="none" stroke="${front}" stroke-width="2.3" stroke-linecap="round"><path d="M340 80q6-1 10 4 3-6 10-6m-70-17q5-1 8 3 3-5 9-5m63-17q7 0 10 4 4-5 9-5"/></g><g fill="${front}"><path d="M0 209q120 37 185 71t233 16q70-30 161-33l221-51v118H0z"/>${trees}</g></svg>`;
    };
  let uid = 0;
  const samples = [
    [
      "風景のノート",
      "@sora_sample",
      "夕暮れの湖で、色を拾う",
      "日が沈む少し前の、空と湖の色。\n次の散歩でも、こんな景色に出会えますように。",
      [0],
      true,
      328,
      "ポスト",
      "空のグラデーションと、手前の木々の明暗が好きです。",
    ],
    [
      "暮らしの手帖",
      "NOTE.EXAMPLE",
      "買い物の前に冷蔵庫をひと目",
      "使いかけの野菜を書き出してから、今夜の献立を考えます。",
      [],
      true,
      0,
      "記事",
      "## まずは野菜室から\n\n半分残った玉ねぎとにんじん。今日は卵を足して、スープにしてみます。\n\n## 足りないものだけメモする\n\n買い物に行く前に、家にあるものをリストから消しておきます。",
    ],
    [
      "森の小道",
      "@mori_sample",
      "同じ湖を、違う時間に",
      "朝と夜を並べてみました。どちらの色が好きですか？",
      [1, 3],
      false,
      184,
      "ポスト",
      "朝の空気の感じがとても好きです。",
    ],
    [
      "散歩日和",
      "@walk_sample",
      "ひと駅ぶん、歩いてみる",
      "いつも通り過ぎる道をゆっくり歩くと、小さなパン屋さんが見つかりました。",
      [],
      false,
      95,
      "ポスト",
      "明日の朝、寄ってみます。",
    ],
    [
      "日々の道具",
      "TOOLS.EXAMPLE",
      "手を止めずにメモを取る",
      "読みかけのページと、次にやることを一行だけ残す。作業を再開するときの小さな工夫を紹介します。",
      [2],
      false,
      0,
      "記事",
      "## 一行だけ書く\n\n本を閉じる前に、気になったページの番号と、次に読みたいところを残します。\n\n## 翌朝のために\n\n一番目につく場所にメモを置きましょう。",
    ],
    [
      "日々の工夫",
      "@margin_sample",
      "朝の片づけ",
      "お湯が沸くまでの間に、テーブルの上だけ片づけています。",
      [],
      true,
      73,
      "ポスト",
      "コーヒーを飲む前にできそうです。",
    ],
  ];
  const mkClip = (n) => {
    let [by, handle, title, text, pics, fav, likes, kind, body] = samples[n];
    return {
      id: "p" + ++uid,
      by,
      handle,
      title,
      text,
      pics,
      fav,
      likes,
      kind,
      body,
      posted: [2, 5, 1, 4, 3, 0][n],
      saved: 6 - n,
      url: "https://sample.example/" + n,
    };
  };
  function collection(name, items) {
    files.push({
      id: "c" + ++uid,
      name,
      items: items.map(mkClip),
      folder: -1,
      clip: true,
      filter: "all",
      sort: 0,
      q: "",
    });
  }
  collection("あとで読む", [0, 1, 2, 3, 4, 5]);
  collection("暮らしのヒント", [1, 3, 5]);
  const primary = files[firstDocs];
  let editRatio = 0;
  let id = win.location.hash === "#clips" ? primary.id : "d0",
    openFolders = new Set([0, 1, 2]),
    historyList = [id],
    pos = 0,
    offsets = {},
    editing = false,
    draft = "",
    focusMode = false,
    sideBefore = false,
    lock = true,
    pin = false,
    font = 16,
    undo = null,
    tipTimer,
    dialogFn,
    afterClose,
    trigger = null,
    auto = false,
    drag = null,
    linkMap = {},
    findIndex = 0;
  const cur = () => files.find((f) => f.id === id),
    file = (x) => files.find((f) => f.id === x),
    item = (x) => cur().items?.find((a) => a.id === x),
    main = $("#main"),
    modal = $("#modal"),
    pop = $("#pop"),
    tree = $("#tree"),
    wait = () => (win.matchMedia("(prefers-reduced-motion:reduce)").matches ? "instant" : "smooth");
  const stack = $("#toast"),
    notices = new Map();
  function dropNote(k, now = false) {
    const r = notices.get(k);
    if (!r) return;
    notices.delete(k);
    win.clearTimeout(r.timer);
    r.anim?.cancel();
    r.el.classList.add("exit");
    r.el.inert = true;
    if (now || wait() === "instant") r.el.remove();
    else win.setTimeout(() => r.el.remove(), 170);
    undo =
      Array.from(notices.values())
        .reverse()
        .find((q) => q.tone === "undo")?.key || null;
  }
  function toast(s, fn, opts = {}) {
    const tone =
      opts.tone || (fn ? "undo" : /ください|できません|デモ|保っています/.test(s) ? "info" : "ok");
    const k = opts.key || (!fn ? "note-" + s : "undo-" + ++uid),
      old = notices.get(k);
    const el = old?.el || document.createElement("div");
    if (old) {
      win.clearTimeout(old.timer);
      old.anim?.cancel();
    }
    const life = opts.stay || tone === "busy" || tone === "error" ? 0 : tone === "undo" ? 5000 : 3000;
    const r = { key: k, el, tone, fn, life, left: life, started: 0, timer: null, paused: false };
    notices.set(k, r);
    if (tone === "undo") undo = k;
    el.className = "notice";
    el.dataset.tone = tone;
    const icon = { ok: "check", busy: "refresh", error: "alert", info: "help", undo: "trash" }[tone];
    el.innerHTML =
      '<span class="noticeBadge">' +
      I(icon, 16) +
      '</span><div class="msg" role="' +
      (tone === "error" ? "alert" : "status") +
      '"><strong>' +
      esc(s) +
      "</strong>" +
      (opts.sub ? "<small>" + esc(opts.sub) + "</small>" : "") +
      "</div>" +
      (fn ? B("noticeDo", "", opts.label || "元に戻す", "noteAct", opts.label || "元に戻す") : "") +
      B("dismiss", "close", "通知を閉じる") +
      (life ? '<span class="life"></span>' : "");
    el.noteKey = k;
    if (!old) {
      el.addEventListener("focusin", () => el.onpointerenter?.());
      el.addEventListener("focusout", () => el.onpointerleave?.());
      stack.append(el);
      stack.scrollTop = stack.scrollHeight;
    }
    if (life) {
      if (wait() !== "instant")
        r.anim = el
          .querySelector(".life")
          .animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], {
            duration: life,
            fill: "forwards",
          });
      const resume = () => {
        if (notices.get(k) !== r || r.timer !== null || el.matches(":hover,:focus-within")) return;
        r.started = performance.now();
        r.anim?.play();
        r.timer = win.setTimeout(() => dropNote(k), r.left);
      };
      const pause = () => {
        if (r.timer === null) return;
        win.clearTimeout(r.timer);
        r.timer = null;
        r.left = Math.max(0, r.left - performance.now() + r.started);
        r.anim?.pause();
      };
      el.onpointerenter = pause;
      el.onpointerleave = () => win.requestAnimationFrame(resume);
      r.anim?.pause();
      win.requestAnimationFrame(resume);
    } else el.onpointerenter = el.onpointerleave = null;
    return k;
  }
  function completeNote(key, text, result, sub = "", delay = 1350) {
    const k = key || "task-" + ++uid;
    toast(text, null, { key: k, tone: "busy" });
    const prev = notices.get(k);
    win.setTimeout(() => {
      if (notices.get(k) === prev) toast(result, null, { key: k, sub });
    }, delay);
  }
  function retryNote() {
    const k = "failed-load";
    toast(
      "手順書を読み込めませんでした",
      () =>
        completeNote(
          k,
          "もう一度読み込んでいます…",
          "手順書を読み込みました",
          "旅の準備 ／ 準備リスト.md",
        ),
      { key: k, tone: "error", sub: "「旅の準備」フォルダが見つかりません。", label: "再試行" },
    );
  }
  function tryNotices() {
    dialog(
      "通知を試す",
      "<p>デモ用の通知を表示します。ファイルやクリップは変更されません。</p>" +
        [
          ["check", "読み込み完了", "3秒"],
          ["refresh", "取り込み中 → 完了", "同じ場所で更新"],
          ["alert", "読み込み失敗", "再試行できます"],
          ["trash", "クリップを削除", "元に戻す"],
          ["copy", "コピー完了", "3秒"],
        ]
          .map(([ic, t, d], i) =>
            B(
              "tryNote:" + i,
              ic,
              t,
              "box rec",
              t + '<span class="grow"></span><small>' + d + "</small>",
            ),
          )
          .join(""),
    );
  }

  function closeMenu() {
    pop.hidden = true;
    pop.innerHTML = "";
  }
  function menu(target, html, point) {
    trigger = target;
    pop.innerHTML = html;
    pop.hidden = false;
    const r = target.getBoundingClientRect();
    pop.style.left =
      Math.max(6, Math.min(win.innerWidth - pop.offsetWidth - 8, point?.x ?? r.left)) + "px";
    pop.style.top =
      Math.max(6, Math.min(win.innerHeight - pop.offsetHeight - 6, point?.y ?? r.bottom + 4)) + "px";
    pop.querySelector("button")?.focus({ preventScroll: true });
  }
  function dialog(title, body, ok, fn, style = "") {
    modal.className = style;
    modal.innerHTML = `<div class="top"><h2 id="guide-title" class="grow ell">${esc(title)}</h2>${B("cancel", "close", "閉じる")}</div><div class="modalBody">${body}</div><div class="error" role="alert"></div>${ok ? '<div class="end">' + B("cancel", "", "キャンセル", "box", "キャンセル") + B("confirm", "", ok, ok === "削除" ? "box danger" : "green", ok) + "</div>" : ""}`;
    dialogFn = fn;
    if (!modal.open) modal.showModal();
    modal.querySelector("input:not([type=checkbox]),textarea,select")?.focus();
  }
  function closeDialog() {
    modal.close();
    dialogFn = null;
  }
  function head() {
    let f = cur(),
      label = f.clip ? "クリップ集" : folders[f.folder],
      sideHidden = document.body.classList.contains("noside");
    $("header").innerHTML =
      `<div class="flex logo"><span class="gold">${I("book", 22)}</span><span class="name">手順書</span><span class="grow"></span>${B("help", "help", "操作ガイド・デモについて")}${B("side", "panel", sideHidden ? "一覧を開く" : "一覧を閉じる")}</div>${B("prev", "chevronLeft", "前に戻る", "ico", "", "" + (pos === 0 ? "disabled" : ""))}${B("next", "chevronRight", "次に進む", "ico opt", "", pos === historyList.length - 1 ? "disabled" : "")}<div class="crumb"><button class="path" data-a="reveal"><span class="ell">${esc(label)}</span></button>${I("chevronRight", 13)}<b class="ell">${esc(f.name)}</b></div><div class="actions">${editing ? B("discard", "", "キャンセル", "box", "キャンセル") + B("save", "check", "保存", "green", "保存") : f.clip ? B("find", "search", "クリップを検索") : B("edit", "edit", "編集  Ctrl+E", "box", "<span>編集</span>") + B("find", "search", "ページ内を検索  Ctrl+F")}${B("reload", "refresh", "再読み込み", "ico opt")}<i class="sep"></i>${B("pin", "pin", "常に手前に表示（デモ）", "ico pin", "", 'aria-pressed="' + pin + '"')}${B("lock", lock ? "lock" : "unlock", "範囲外クリックで隠す動作を固定（デモ）", "ico lock", "", 'aria-pressed="' + lock + '"')}${B("focus", focusMode ? "windowRestore" : "maximize", focusMode ? "元の表示に戻す  F11" : "集中表示  F11")}${more("options", "表示と操作")}</div>`;
  }
  function treeRender() {
    let q = $("#query").value.trim().toLowerCase();
    const row = (f) =>
      `<div class="row ${f.clip ? "" : "file"} ${f.id === id ? "active" : ""}" data-file="${f.id}"><button data-a="go:${f.id}" aria-current="${f.id === id ? "page" : "false"}"><span class="${f.clip ? "clipIcon" : "docIcon"}">${I(f.clip ? "clips" : f.name.endsWith(".txt") ? "fileText" : "book", 16)}</span><span class="ell">${esc(f.name)}</span>${f.clip ? '<span class="num">' + f.items.length + "</span>" : linkMap[f.id] ? I("link", 12) : ""}</button>${B("filemenu:" + f.id, "more", f.name + " の操作", "ico extra")}</div>`;
    let h = "";
    if (q) {
      let hits = files.filter((f) =>
        (f.name + " " + (f.md ?? f.items.map((i) => i.title + " " + i.by + " " + i.text).join(" ")))
          .toLowerCase()
          .includes(q),
      );
      h =
        `<div class="category">検索結果 ${hits.length} 件</div>` +
        hits.map(row).join("") +
        (hits.length ? "" : '<div class="empty">該当する項目がありません</div>');
    } else {
      h =
        `<div class="category">クリップ集 ${B("newclips", "add", "クリップ集を作成")}</div>` +
        files
          .filter((f) => f.clip)
          .map(row)
          .join("") +
        `<div class="category">フォルダ ${B("newfolder", "add", "フォルダを作成")}</div>`;
      folders.forEach((name, i) => {
        let a = files.filter((f) => f.folder === i),
          o = openFolders.has(i);
        h += `<div class="row folder"><button data-a="folder:${i}" aria-expanded="${o}">${I(o ? "chevronDown" : "chevronRight", 13)}<span class="folderIcon">${I("folder")}</span><span class="ell">${esc(name)}</span><span class="num">${a.length}</span></button>${B("new:" + i, "add", "手順書を作成", "ico extra")}</div>${o ? '<div class="branch">' + a.map(row).join("") + "</div>" : ""}`;
      });
    }
    tree.innerHTML = h;
    $("#qclear").hidden = !q;
    $("#slash").hidden = !!q;
  }
  function remember() {
    const s = $("#scroll") || $("#feed");
    if (s) offsets[id] = s.scrollTop;
  }
  function go(x, idx) {
    if (!file(x)) return;
    if (editing && draft !== cur().md) {
      askLeave(() => go(x, idx));
      return;
    }
    remember();
    editing = false;
    id = x;
    if (idx !== undefined) pos = idx;
    else if (historyList[pos] !== x) {
      historyList = historyList.slice(0, pos + 1);
      historyList.push(x);
      pos++;
    }
    if (!cur().clip) openFolders.add(cur().folder);
    if (win.innerWidth <= 840) document.body.classList.add("noside");
    render();
    tree.querySelector(".active")?.scrollIntoView({ block: "nearest" });
  }
  function render() {
    head();
    treeRender();
    if (editing) return editor();
    if (cur().clip) clips();
    else read();
    const s = $("#scroll") || $("#feed");
    if (s) {
      s.scrollTop = offsets[id] || 0;
      track();
    }
  }
  function md(s) {
    return DOMPurify.sanitize(marked.parse(s), {
      ALLOWED_TAGS:
        "p h1 h2 h3 h4 h5 h6 ol ul li input em strong del table tbody thead tr th td blockquote br pre code hr a".split(
          " ",
        ),
      ALLOWED_ATTR: ["type", "checked", "disabled"],
      ALLOW_DATA_ATTR: false,
    }).replace(/<input(?![^>]*type="checkbox")[^>]*>/gi, "");
  }
  const content = (f) =>
    f.name.endsWith(".txt") ? '<div class="plain">' + esc(f.md) + "</div>" : md(f.md);
  function read() {
    const f = cur();
    main.innerHTML = `<div class="page"><div id="scroll" tabindex="0" aria-label="手順書本文"><article class="paper">${content(f)}</article></div><aside class="rail"><h3>このページの目次</h3><nav class="toc"></nav><div class="related"><h3>関連する資料</h3>${files
      .filter((x) => x.folder === f.folder && x.id !== id)
      .slice(0, 3)
      .concat(files.filter((x) => x.clip).slice(-1))
      .map((x) =>
        B(
          "go:" + x.id,
          x.clip ? "clips" : "fileText",
          x.name,
          "",
          '<span class="ell">' + esc(x.name) + "</span>",
        ),
      )
      .join("")}</div></aside></div>`;
    all(".paper input").forEach((e, i) => {
      e.disabled = false;
      e.setAttribute("aria-label", e.parentElement.innerText);
      e.onchange = () => {
        let j = 0;
        f.md = f.md.replace(/^(\s*[-*+] )\[[ xX]\]/gm, (a, b) =>
          j++ === i ? b + (e.checked ? "[x]" : "[ ]") : a,
        );
      };
    });
    $(".toc").innerHTML =
      headings()
        .map((e, i) => B("jump:" + i, "", e.innerText, e.tagName === "H3" ? "h3" : "", esc(e.innerText)))
        .join("") || "<small>見出しはありません</small>";
    $("#scroll").onscroll = track;
  }
  function headings() {
    return all(".paper h2,.paper h3");
  }
  function targets() {
    return cur().clip ? all(".card") : headings();
  }
  function track() {
    let s = $("#scroll") || $("#feed");
    if (!s) return;
    let index = Math.max(
      0,
      targets().findLastIndex(
        (e) => e.getBoundingClientRect().top <= s.getBoundingClientRect().top + 68,
      ),
    );
    if (s.scrollTop > 10 && s.scrollHeight - s.clientHeight - s.scrollTop < 2)
      index = targets().length - 1;
    all(".toc button").forEach((b, i) => {
      b.classList.toggle("current", i === index);
      if (i === index) {
        b.setAttribute("aria-current", "location");
        let rail = b.closest(".rail");
        if (
          b.offsetTop < rail.scrollTop ||
          b.offsetTop + b.offsetHeight > rail.scrollTop + rail.clientHeight
        )
          b.scrollIntoView({ block: "nearest" });
      } else b.removeAttribute("aria-current");
    });
  }
  function editor() {
    main.innerHTML = `<div class="editTop">${B("bold", "", "太字", "ico", "B")}${B("heading", "", "見出し", "ico", "H2")}${B("task", "check", "チェックリスト")}${B("quote", "", "引用", "ico", "❞")}<span class="grow"></span><span class="muted" id="edstat"></span> <span class="optional">Ctrl + S で保存</span></div><div class="editPane"><textarea aria-label="本文を編集" spellcheck="false"></textarea><div class="preview"><article class="paper"></article></div></div>`;
    let t = $(".editPane textarea");
    t.value = draft;
    t.oninput = () => {
      draft = t.value;
      $(".preview article").innerHTML = content({ ...cur(), md: draft });
      $("#edstat").innerText = (draft === cur().md ? "" : "未保存 ・ ") + draft.length + " 文字";
    };
    t.oninput();
    t.onscroll = () => {
      let v = $(".preview");
      v.scrollTop =
        (t.scrollTop / Math.max(1, t.scrollHeight - t.clientHeight)) * (v.scrollHeight - v.clientHeight);
    };
    let at =
      editRatio === 0
        ? 0
        : Math.max(0, t.value.lastIndexOf("\n", Math.round(editRatio * t.value.length)));
    t.focus({ preventScroll: true });
    t.setSelectionRange(at, at);
    t.scrollTop = editRatio * (t.scrollHeight - t.clientHeight);
    t.onscroll();
  }
  function askLeave(fn) {
    dialog(
      "編集中の変更があります",
      "<p>変更を保存してから移動しますか？</p>" +
        B("lose", "", "保存せずに移動", "box danger", "保存せずに移動"),
      "保存して移動",
      () => {
        cur().md = draft;
        editing = false;
        closeDialog();
        fn();
      },
    );
    afterClose = () => {
      editing = false;
      closeDialog();
      fn();
    };
  }
  const sorts = [
    "自分の並び",
    "お気に入り順",
    "いいねの多い順",
    "新しく保存した順",
    "投稿の新しい順",
    "投稿の古い順",
  ];
  function visible() {
    let f = cur(),
      q = f.q.toLowerCase().trim();
    let r = f.items.filter(
      (o) =>
        (f.filter === "all" || (f.filter === "fav" ? o.fav : o.kind === f.filter)) &&
        [o.by, o.title, o.handle, o.text, o.body, o.url].join(" ").toLowerCase().includes(q),
    );
    if (f.sort)
      r.sort(
        (a, b) =>
          [
            0,
            +b.fav - +a.fav,
            b.likes - a.likes,
            b.saved - a.saved,
            b.posted - a.posted,
            a.posted - b.posted,
          ][f.sort],
      );
    return r;
  }
  function clips() {
    let f = cur();
    main.innerHTML = `<div class="clipHead"><div class="top"><h1 class="ell">${esc(f.name)}</h1><span class="tag">クリップ集</span><small id="meta" class="optional"></small><span class="grow"></span>${B("auto", "bolt", "リンクを貼ると自動で取り込む（デモ）", "ico", "", 'aria-pressed="' + auto + '"')}${B("import", "add", "取り込む", "box", "取り込む")}${more("clipoptions", "クリップ集の操作")}</div><div class="line"><div class="tabs"></div><span class="grow"></span><div class="field">${I("search", 16)}<input id="cq" aria-label="クリップ集の中を検索" placeholder="クリップを検索" value="${esc(f.q)}">${B("clearclip", "close", "クリップ検索をクリア")}</div>${B("sort", "sort", "並べ替え", "sort", sorts[f.sort] + I("chevronDown", 13))}</div></div><div class="clipPage"><div id="feed" tabindex="0" aria-label="クリップ一覧"></div><aside class="rail clipRail"><h3>このクリップ集</h3><nav class="toc"></nav></aside></div>`;
    $("#cq").oninput = (e) => {
      f.q = e.target.value;
      paint();
    };
    $("#feed").onscroll = track;
    paint();
  }
  function paint(keep = false) {
    let f = cur(),
      rows = visible(),
      feed = $("#feed"),
      y = keep ? feed.scrollTop : 0;
    $("[data-a=clearclip]").hidden = !f.q;
    $("#meta").textContent =
      f.items.length +
      " 件 ・ " +
      f.items.reduce((s, x) => s + 0.08 + x.pics.length * 1.34, 0).toFixed(1) +
      " MB";
    $(".tabs").innerHTML = [
      ["all", "すべて"],
      ["fav", "お気に入り"],
      ["記事", "記事"],
    ]
      .map(([a, t]) =>
        B(
          "filter:" + a,
          a === "fav" ? "heart" : "",
          t,
          "tab " + (a === f.filter ? "sel" : ""),
          t +
            '<span class="count">' +
            f.items.filter((i) => a === "all" || (a === "fav" ? i.fav : i.kind === a)).length +
            "</span>",
          'aria-pressed="' + (a === f.filter) + '"',
        ),
      )
      .join("");
    feed.innerHTML =
      rows.map(card).join("") ||
      `<div class="empty"><h3>${f.items.length ? "該当するクリップはありません" : "クリップはまだありません"}</h3>${f.items.length ? B("resetfilter", "refresh", "絞り込みを解除", "box", "絞り込みを解除") : B("import", "add", "クリップを取り込む", "box", "クリップを取り込む")}</div>`;
    $(".toc").innerHTML = rows
      .map(
        (o, i) =>
          `<button data-a="jump:${i}"><span class="thumb">${o.pics.length ? art(o.pics[0]) : I(o.kind === "記事" ? "fileText" : "quote")}</span><span>${esc(o.title)}</span></button>`,
      )
      .join("");
    for (const el of all(".card")) {
      el.ondragstart = (e) => {
        if (!e.target.closest(".grip")) {
          e.preventDefault();
          return;
        }
        drag = el.dataset.id;
        e.dataTransfer.setData("text/plain", drag);
        el.classList.add("dragging");
      };
      el.ondragend = () => {
        drag = null;
        all(".target,.dragging").forEach((e) => e.classList.remove("target", "dragging"));
      };
      el.ondragover = (e) => {
        if (drag) {
          e.preventDefault();
          el.classList.add("target");
        }
      };
      el.ondragleave = () => el.classList.remove("target");
      el.ondrop = (e) => {
        e.preventDefault();
        if (drag) {
          move(drag, el.dataset.id);
          drag = null;
        }
      };
    }
    feed.scrollTop = y;
    track();
  }
  function card(o) {
    let a = o.kind === "記事",
      k = o.id;
    return `<section tabindex="0" class="card" data-id="${k}" aria-label="${esc(o.title)}"><div class="by"><div class="avatar ${a ? "article" : ""}">${esc(o.by[0])}</div><div class="grow ell"><b>${esc(o.by)}</b><div class="meta ell">${esc(o.handle)} ・ ${o.imported ? "今" : "12月" + (7 + o.posted) + "日"}</div></div>${a ? '<span class="tag">記事</span>' : ""}${cur().sort ? "" : B("arrange:" + k, "grip", "ドラッグで並べ替え ・ Alt + ↑ ↓", "ico grip", "", 'draggable="true"')}${more("post:" + k, "クリップの操作")}</div>${a ? "<h2>" + esc(o.title) + "</h2>" : ""}<p>${esc(o.text)}</p>${o.pics.length ? '<div class="media ' + (o.pics.length > 1 ? "multi" : "") + '">' + o.pics.map((n, i) => `<button data-a="zoom:${k}:${i}" aria-label="画像を拡大 ${i + 1}">${art(n)}<span class="zoom">${I("maximize")}</span></button>`).join("") + "</div>" : ""}${o.posted === 4 ? '<div class="quote">暮らしのメモ　@sample<br>明日の準備をひとつだけ。</div>' : ""}${a ? "<details " + (o.expanded ? "open" : "") + '><summary>記事の本文</summary><div class="articleText">' + md(o.body) + "</div></details>" : o.expanded ? '<div class="quote"><b>返信　@reader_sample</b><br>' + esc(o.body) + "</div>" : ""}<div class="postfoot">${B("like:" + k, "heart", o.fav ? "お気に入りから外す" : "お気に入りにする", o.fav ? "like fav" : "like", o.fav ? "お気に入り" : "保存", 'aria-pressed="' + o.fav + '"')}${a ? "" : B("reply:" + k, "reply", "返信を表示", "", o.expanded ? "閉じる" : "返信 1")}<span class="metrics grow">${o.likes ? "いいね " + o.likes : ""}</span>${B("copy:" + k, "copy", "本文をコピー", "ico")}${B("link:" + k, "external", a ? "元の記事を開く" : "元のポストを開く", "", a ? "元の記事" : "元のポスト")}</div></section>`;
  }
  function move(x, y) {
    let f = cur(),
      a = f.items,
      from = a.indexOf(item(x)),
      to = a.indexOf(item(y));
    if (to < 0 || from === to) return;
    if (f.sort) {
      toast("「自分の並び」で移動できます");
      return;
    }
    a.splice(to, 0, ...a.splice(from, 1));
    paint(true);
    $('.card[data-id="' + x + '"]')?.focus({ preventScroll: true });
  }
  let photo, photoN;
  function light(o, n) {
    photo = o;
    photoN = (n + o.pics.length) % o.pics.length;
    dialog(
      o.title,
      art(o.pics[photoN]) +
        `<div class="flex">${o.pics.length > 1 ? B("imgprev", "chevronLeft", "前の画像") : ""}${photoN + 1} / ${o.pics.length}${o.pics.length > 1 ? B("imgnext", "chevronRight", "次の画像") : ""}</div>`,
      null,
      null,
      "light",
    );
  }
  function importer(value = "") {
    dialog(
      "クリップを取り込む",
      '<p>サンプルを使うか、リンクを1行に1件ずつ貼り付けてください。外部サイトには接続せず、仮の記事を追加します。</p><textarea id="links" aria-label="取り込むリンク" placeholder="https://…">' +
        esc(value) +
        '</textarea><div class="flex">' +
        B("sample", "add", "サンプルを2件入れる", "box", "サンプルを2件入れる") +
        B("samplefile", "fileUpload", "ファイルから", "box", "ファイルから") +
        "</div>",
      "取り込む",
      () => {
        let f = cur(),
          list = $("#links").value.split(/\s+/).filter(Boolean),
          added = 0;
        if (!list.length || list.some((s) => !/^https?:\/\/[^\s/]+/i.test(s))) {
          $(".error").textContent = "http または https から始まるリンクを入れてください";
          return;
        }
        for (let url of list) {
          if (f.items.some((o) => o.url === url)) continue;
          let o = mkClip(added % 2 ? 3 : 4);
          o.url = url;
          o.imported = true;
          o.saved = uid;
          o.posted = uid;
          o.title = added % 2 ? "書き始めるまでの習慣" : "旅先で残す三行の日記";
          o.text =
            added % 2
              ? "その日に撮った一枚を選んで、見たものを三行だけ書き留める。"
              : "一枚の写真と一緒に、その日の空気を思い出すための短い記録。";
          o.by = "取り込みサンプル";
          o.handle = "DEMO";
          o.body = "その場所にいた人、聞こえた音、手に触れたものを一つずつ書く。";
          f.items.unshift(o);
          added++;
        }
        closeDialog();
        f.q = "";
        f.sort = 0;
        f.filter = "all";
        offsets[id] = 0;
        render();
        completeNote(
          null,
          "クリップを取り込んでいます…",
          added ? "クリップを" + added + "件取り込みました" : "すべて取り込み済みです",
          f.name + (added < list.length ? " ・ 重複" + (list.length - added) + "件をスキップ" : ""),
        );
      },
    );
  }
  async function copyText(t) {
    try {
      await navigator.clipboard.writeText(t);
      toast("コピーしました");
    } catch {
      dialog(
        "コピーするテキスト",
        "<p>Ctrl+C でコピーできます。</p><textarea readonly>" + esc(t) + "</textarea>",
      );
      modal.querySelector("textarea").select();
    }
  }
  function askName(title, value, run) {
    dialog(
      title,
      '<label>名前<input id="newname" maxlength="70" value="' + esc(value) + '"></label>',
      "決定",
      () => {
        let v = $("#newname").value.trim();
        if (!v || /[\\/]/.test(v)) {
          $(".error").textContent = "名前を確認してください";
          return;
        }
        closeDialog();
        run(v);
      },
    );
    $("#newname").select();
  }
  function fileMenu(x, el, pt) {
    let f = file(x);
    menu(
      el,
      menuItem("go:" + x, "book", "開く") +
        (!f.clip ? menuItem("attach:" + x, "link", "次の一手に紐づける") : "") +
        menuItem("rename:" + x, "rename", "名前を変更") +
        menuItem("duplicate:" + x, "copy", "複製") +
        menuItem("filecopy:" + x, "copy", "内容をコピー") +
        "<hr>" +
        menuItem("deletefile:" + x, "trash", "削除"),
      pt,
    );
  }
  function removeEntry(x) {
    let f = file(x);
    if (files.length < 2) return toast("最後の項目は残してください");
    dialog("「" + f.name + "」を削除しますか？", "<p>デモ内の項目だけを削除します。</p>", "削除", () => {
      closeDialog();
      let p = files.indexOf(f);
      files.splice(p, 1);
      if (id === x) id = files[0].id;
      historyList = [id];
      pos = 0;
      render();
      toast("削除しました", () => {
        files.splice(p, 0, f);
        go(x);
      });
    });
  }
  function clearMarks() {
    for (let m of all(".paper mark")) {
      let p = m.parentElement;
      m.replaceWith(document.createTextNode(m.textContent));
      p.normalize();
    }
  }
  function mark() {
    clearMarks();
    findIndex = 0;
    let q = $("#findinput").value.toLowerCase();
    if (q) {
      let w = document.createTreeWalker($(".paper"), NodeFilter.SHOW_TEXT),
        ns = [];
      while (w.nextNode()) ns.push(w.currentNode);
      for (let node of ns) {
        let t = node.textContent,
          l = t.toLowerCase(),
          i = l.indexOf(q);
        if (i < 0) continue;
        let parts = [],
          p = 0;
        while (i >= 0 && parts.length < 1000) {
          let m = document.createElement("mark");
          m.textContent = t.slice(i, i + q.length);
          parts.push(t.slice(p, i), m);
          p = i + q.length;
          i = l.indexOf(q, p);
        }
        node.replaceWith(...parts, t.slice(p));
      }
    }
    hit(0);
  }
  function hit(d) {
    let ms = all(".paper mark");
    findIndex = (findIndex + d + ms.length) % (ms.length || 1);
    $("#found").textContent = ms.length ? findIndex + 1 + " / " + ms.length : "0 件";
    ms.forEach((m, i) => m.classList.toggle("hit", i === findIndex));
    ms[findIndex]?.scrollIntoView({ block: "center" });
  }
  function search() {
    if (cur().clip) {
      $("#cq").focus();
      return;
    }
    if (editing) {
      $(".editPane textarea").focus();
      return;
    }
    if (!$("#findbar")) {
      main.insertAdjacentHTML(
        "afterbegin",
        '<div class="field" id="findbar">' +
          I("search") +
          '<input id="findinput" placeholder="本文を検索" aria-label="本文を検索"><small id="found"></small>' +
          B("hitprev", "chevronLeft", "前へ") +
          B("hitnext", "chevronRight", "次へ") +
          B("clearfind", "close", "検索を閉じる") +
          "</div>",
      );
      $("#findinput").oninput = mark;
    }
    $("#findinput").focus();
  }
  function action(code, el) {
    let [a, x, y] = code.split(":"),
      f = cur(),
      o = f.clip && item(x),
      m = menuItem;
    $("#tip").hidden = true;
    win.clearTimeout(tipTimer);
    closeMenu();
    switch (a) {
      case "go":
      case "pick":
        closeDialog();
        go(x);
        break;
      case "folder": {
        let n = +x;
        if (openFolders.has(n)) openFolders.delete(n);
        else openFolders.add(n);
        treeRender();
        tree.querySelector('[data-a="folder:' + n + '"]')?.focus();
        break;
      }
      case "side":
        document.body.classList.toggle("noside");
        head();
        break;
      case "reveal":
        document.body.classList.remove("noside");
        $("#query").value = "";
        if (!f.clip) openFolders.add(f.folder);
        head();
        treeRender();
        tree.querySelector(".active")?.scrollIntoView({ block: "nearest" });
        break;
      case "prev":
      case "next": {
        let i = pos + (a === "next" ? 1 : -1);
        if (historyList[i]) go(historyList[i], i);
        break;
      }
      case "focus":
        focusMode = !focusMode;
        if (focusMode) sideBefore = document.body.classList.contains("noside");
        document.body.classList.toggle("reading", focusMode);
        document.body.classList.toggle("noside", focusMode || sideBefore);
        head();
        break;
      case "pin":
        pin = !pin;
        head();
        toast("常に手前　" + (pin ? "オン" : "オフ") + "（表示デモ）");
        break;
      case "lock":
        lock = !lock;
        head();
        toast("範囲外クリックで隠す　" + (lock ? "オフ" : "オン") + "（表示デモ）");
        break;
      case "find":
        search();
        break;
      case "clearfind":
        clearMarks();
        $("#findbar")?.remove();
        break;
      case "hitprev":
      case "hitnext":
        hit(a === "hitprev" ? -1 : 1);
        break;
      case "qclear":
        $("#query").value = "";
        treeRender();
        $("#query").focus();
        break;
      case "options":
        menu(
          el,
          (!f.clip && !editing
            ? m("outline", "list", "ページ内目次") +
              m("font", "type", "文字サイズ　" + font + "px") +
              m("attach:" + id, "link", "次の一手に紐づける")
            : "") +
            (!editing
              ? m("rename:" + id, "rename", "名前を変更") + m("filecopy:" + id, "copy", "内容をコピー")
              : "") +
            m("outside", "external", "外部で開く（デモ）") +
            "<hr>" +
            m("pin", "pin", "常に手前　" + (pin ? "オン" : "オフ")) +
            m("lock", "lock", "ロック　" + (lock ? "オン" : "オフ")) +
            m("notices", "alert", "通知を試す") +
            m("help", "help", "操作ガイド", "?") +
            m("reset", "refresh", "サンプルを初期化"),
        );
        break;
      case "outline":
        dialog(
          "ページ内目次",
          headings()
            .map((e, i) => B("jump:" + i, "", "見出しへ", "rec", esc(e.innerText)))
            .join("") || "<p>見出しはありません。</p>",
        );
        break;
      case "font":
        dialog(
          "本文の文字サイズ",
          '<p>小さい文字から大きい文字まで調整できます。</p><input id="scale" type="range" min="13" max="23" value="' +
            font +
            '"><p id="sizePreview">本文の見本　' +
            font +
            "px</p>",
          "適用",
          () => {
            font = +$("#scale").value;
            document.documentElement.style.setProperty("--size", font + "px");
            closeDialog();
          },
        );
        $("#scale").oninput = (e) => {
          $("#sizePreview").innerText = "本文の見本　" + e.target.value + "px";
          $("#sizePreview").style.fontSize = e.target.value + "px";
        };
        break;
      case "reload":
        if (editing) {
          toast("編集中の内容を保っています");
          break;
        }
        remember();
        render();
        toast(f.clip ? "クリップ集を更新しました" : "手順書を再読み込みしました", null, { sub: f.name });
        break;
      case "reloadtree":
        treeRender();
        toast("一覧を更新しました");
        break;
      case "jump":
        closeDialog();
        targets()[+x]?.scrollIntoView({ behavior: wait(), block: "start" });
        break;
      case "edit":
        if (f.clip || editing) break;
        remember();
        editRatio =
          $("#scroll").scrollTop / Math.max(1, $("#scroll").scrollHeight - $("#scroll").clientHeight);
        editing = true;
        draft = f.md;
        head();
        editor();
        break;
      case "save":
        if (editing) {
          f.md = draft;
          editing = false;
          render();
          toast("手順書を保存しました", null, { sub: f.name });
        }
        break;
      case "discard":
        if (draft === f.md) {
          editing = false;
          render();
        } else
          dialog(
            "編集を取り消しますか？",
            "<p>保存していない変更が失われます。</p>",
            "変更を破棄",
            () => {
              editing = false;
              closeDialog();
              render();
            },
          );
        break;
      case "lose":
        afterClose();
        break;
      case "bold":
      case "heading":
      case "quote":
      case "task": {
        let t = $(".editPane textarea"),
          v = t.value.substring(t.selectionStart, t.selectionEnd) || "テキスト";
        t.setRangeText(
          a === "bold" ? "**" + v + "**" : "\n" + { heading: "## ", quote: "> ", task: "- [ ] " }[a] + v,
          t.selectionStart,
          t.selectionEnd,
          "end",
        );
        t.focus();
        t.oninput();
        break;
      }
      case "filemenu":
        fileMenu(x, el);
        break;
      case "new":
      case "newclips":
      case "newfolder":
      case "load":
        if (editing) {
          toast("編集中の手順書を保存してください");
          break;
        }
        if (a === "load") {
          dialog(
            "手順書を読み込む",
            "<p>サンプルのフォルダを一覧に追加します。PC のファイルにはアクセスしません。</p>" +
              ["写真と散歩", "旅の準備", "勉強ノート"]
                .map((n, i) => B("loadsample:" + i, "folder", n, "box rec", n))
                .join(""),
          );
          break;
        }
        askName(
          a === "new" ? "新しい手順書" : a === "newclips" ? "クリップ集を作成" : "フォルダを作成",
          a === "new" ? "新しい手順書.md" : "",
          (v) => {
            if (a === "newfolder") {
              folders.push(v);
              openFolders.add(folders.length - 1);
              treeRender();
              action("new:" + (folders.length - 1));
              return;
            }
            if (a === "newclips") collection(v, []);
            else
              files.push({
                id: "d" + ++uid,
                name: /\.(md|txt)$/i.test(v) ? v : v + ".md",
                md: "# " + v.replace(/\.md$/, "") + "\n\n",
                folder: +x,
              });
            $("#query").value = "";
            go(files.at(-1).id);
            if (a === "new") action("edit");
          },
        );
        break;
      case "loadsample": {
        let n = ["写真と散歩", "旅の準備", "勉強ノート"][x];
        closeDialog();
        if (folders.includes(n)) {
          let prior = files.find((k) => k.folder === folders.indexOf(n));
          if (prior) go(prior.id);
          toast("読み込み済みのフォルダです", null, { tone: "info", sub: n });
          break;
        }
        folders.push(n);
        files.push({
          id: "d" + ++uid,
          folder: folders.length - 1,
          name: "準備リスト.md",
          md:
            "# " +
            n +
            "\n\n## 準備\n- [ ] " +
            ["カメラの充電を確認", "新幹線の予約を確認", "昨日のメモを開く"][x] +
            "\n- [ ] ノートを用意する\n\n## あとで\n印象に残ったことを一行だけ書く。",
        });
        $("#query").value = "";
        go(files.at(-1).id);
        toast("手順書を読み込みました", null, { sub: n + " ／ 準備リスト.md" });
        break;
      }
      case "rename":
        askName("名前を変更", file(x).name, (v) => {
          file(x).name = v;
          head();
          treeRender();
          if (id === x && !editing) {
            remember();
            render();
          }
        });
        break;
      case "duplicate": {
        if (editing) return toast("編集中の内容を保存してください");
        let cp = structuredClone(file(x));
        cp.id = "dup" + ++uid;
        cp.name = cp.name.replace(/(\.(md|txt))?$/, " のコピー$1");
        files.push(cp);
        go(cp.id);
        break;
      }
      case "deletefile":
        if (editing) return toast("編集中の内容を保存してください");
        removeEntry(x);
        break;
      case "attach":
        dialog(
          "次の一手に紐づける",
          "<p>" +
            esc(file(x).name) +
            '</p><label>開始時に一緒に開く一手<select id="project">' +
            [
              "紐づけなし",
              "連絡 ・ メールを1通だけ返す",
              "買い物 ・ 夕飯の買い物リストを書く",
              "運動 ・ 筋トレを1セットする",
            ]
              .map(
                (v, i) =>
                  '<option value="' +
                  i +
                  '" ' +
                  (linkMap[x] == i ? "selected" : "") +
                  ">" +
                  v +
                  "</option>",
              )
              .join("") +
            "</select></label><small>このデモだけに反映されます。</small>",
          "適用",
          () => {
            linkMap[x] = +$("#project").value;
            closeDialog();
            treeRender();
            toast(linkMap[x] ? "一手に紐づけました" : "紐づけを解除しました");
          },
        );
        break;
      case "filecopy":
        copyText(
          file(x).md ??
            file(x)
              .items.map((i) => i.title + "\n" + i.text)
              .join("\n\n"),
        );
        break;
      case "outside":
      case "link":
        dialog(
          "外部で開く",
          "<p>" +
            esc(o?.url || f.name) +
            "</p><small>デモでは外部アプリやブラウザを起動しません。</small>",
          "閉じる",
          closeDialog,
        );
        break;
      case "clearclip":
        f.q = "";
        $("#cq").value = "";
        paint();
        $("#cq").focus();
        break;
      case "filter":
        f.filter = x;
        paint();
        $(".tab.sel").focus({ preventScroll: true });
        break;
      case "resetfilter":
        f.filter = "all";
        f.q = "";
        $("#cq").value = "";
        paint();
        break;
      case "sort":
        menu(el, sorts.map((t, i) => m("order:" + i, i === f.sort ? "check" : "", t)).join(""));
        break;
      case "order":
        f.sort = +x;
        offsets[id] = 0;
        render();
        break;
      case "clipoptions":
        menu(
          el,
          m("import", "add", "まとめて取り込む") +
            m("auto", "bolt", "自動取り込み　" + (auto ? "オン" : "オフ")) +
            m("ai", "copy", "AI に渡す形でコピー") +
            m("rename:" + id, "rename", "名前を変更") +
            m("newclips", "clips", "新しいクリップ集"),
        );
        break;
      case "like":
        o.fav = !o.fav;
        if (f.filter === "fav" || f.sort === 1) paint(true);
        else {
          el.classList.toggle("fav", o.fav);
          el.innerHTML = I("heart") + (o.fav ? "お気に入り" : "保存");
          el.setAttribute("aria-pressed", o.fav);
          el.dataset.tip = o.fav ? "お気に入りから外す" : "お気に入りにする";
          el.setAttribute("aria-label", el.dataset.tip);
          $(".tabs .tab:nth-child(2) .count").innerText = f.items.filter((t) => t.fav).length;
        }
        break;
      case "reply":
        o.expanded = !o.expanded;
        paint(true);
        break;
      case "arrange":
        menu(
          el,
          m("up:" + x, "chevronLeft", "上に移動", "Alt ↑") +
            m("down:" + x, "chevronRight", "下に移動", "Alt ↓"),
        );
        break;
      case "up":
      case "down": {
        let arr = visible(),
          next = arr[arr.indexOf(o) + (a === "up" ? -1 : 1)];
        if (next) move(x, next.id);
        break;
      }
      case "post":
        postMenu(x, el);
        break;
      case "copy":
        copyText(o.text + (o.kind === "記事" ? "\n\n" + o.body : ""));
        break;
      case "url":
        copyText(o.url);
        break;
      case "ai": {
        let list = x ? [o] : visible(),
          text = list
            .map((v) => v.title + "\n" + v.text + "\n" + v.body + "\n出典 " + v.url)
            .join("\n\n");
        dialog(
          "AI に渡す形でコピー",
          "<p>" +
            list.length +
            " 件の本文と出典をまとめます。デモではテキストのみコピーします。</p><textarea readonly>" +
            esc(text) +
            "</textarea>",
          "コピー",
          () => {
            closeDialog();
            copyText(text);
          },
        );
        break;
      }
      case "remove": {
        let idx = f.items.indexOf(o);
        f.items.splice(idx, 1);
        paint(true);
        treeRender();
        toast("クリップを削除しました", () => {
          f.items.splice(idx, 0, o);
          if (id === f.id) paint(true);
          treeRender();
        });
        break;
      }
      case "auto":
        auto = !auto;
        remember();
        render();
        toast(auto ? "自動取り込みをオンにしました（デモ）" : "自動取り込みをオフにしました");
        break;
      case "import":
        importer();
        break;
      case "sample":
        $("#links").value = "https://notes.example/travel\nhttps://posts.example/123";
        break;
      case "samplefile":
        $("#links").value =
          "https://sample.example/saved-1\nhttps://sample.example/saved-2\nhttps://sample.example/saved-3";
        $(".error").style.color = "var(--muted)";
        $(".error").textContent = "サンプルの links.txt を読み込みました";
        break;
      case "zoom":
        light(o, +y);
        break;
      case "imgprev":
      case "imgnext":
        light(photo, photoN + (a === "imgprev" ? -1 : 1));
        break;
      case "undo":
      case "noticeDo": {
        let k = a === "undo" ? undo : el.closest(".notice").noteKey,
          r = notices.get(k);
        if (!r) break;
        if (r.tone !== "error") dropNote(k, true);
        r.fn?.();
        break;
      }
      case "dismiss":
        dropNote(el.closest(".notice").noteKey);
        break;
      case "notices":
        tryNotices();
        break;
      case "tryNote":
        closeDialog();
        [
          () => toast("手順書を読み込みました", null, { sub: "写真と散歩 ／ 準備リスト.md" }),
          () =>
            completeNote(
              "demo-import",
              "クリップを取り込んでいます…",
              "クリップを3件取り込みました",
              "あとで読む ・ 重複1件をスキップ",
              2000,
            ),
          retryNote,
          () => toast("クリップを削除しました", () => toast("元に戻しました")),
          () => toast("本文をコピーしました"),
        ][+x]();
        break;
      case "cancel":
        closeDialog();
        break;
      case "confirm":
        dialogFn?.();
        break;
      case "reset":
        dialog(
          "デモを初期化しますか？",
          "<p>編集や取り込みを取り消し、最初の状態に戻します。</p>",
          "初期化",
          resetGuide,
        );
        break;
      case "help":
        dialog(
          "手順書の操作ガイド",
          B("notices", "alert", "通知を試す", "box rec", "通知を試す") +
            "<p>Life Launcher の操作デモです。データは架空で、変更はこのページを再読み込みすると消えます。</p><p>左上の「あとで読む」でクリップ集へ。画像を押して拡大、ハートでお気に入り、右の一覧で移動できます。</p><p>フォルダ横の＋で手順書を作成。ファイルを右クリックすると名前の変更や一手への紐づけができます。</p>" +
            [
              ["一覧を検索", "/"],
              ["本文を検索", "Ctrl F"],
              ["編集 ／ 保存", "Ctrl E / S"],
              ["表示切り替え", "F11"],
              ["戻る ／ 進む", "Alt ← →"],
              ["クリップを移動", "Alt ↑ ↓"],
              ["閉じる", "Esc"],
            ]
              .map(
                ([s, k]) =>
                  '<div class="flex shortcut"><span class="grow">' +
                  s +
                  "</span><kbd>" +
                  k +
                  "</kbd></div>",
              )
              .join("") +
            "<p><small>ウィンドウの固定・ロック、外部起動、ファイルやリンクの取り込みは表示デモです。PDF の代わりにテキストをコピーします。</small></p>",
        );
        break;
    }
  }
  function postMenu(x, el, pt) {
    menu(
      el,
      menuItem("like:" + x, "heart", item(x).fav ? "お気に入りから外す" : "お気に入りにする") +
        menuItem("copy:" + x, "copy", "本文をコピー") +
        menuItem("url:" + x, "link", "リンクをコピー") +
        menuItem("ai:" + x, "fileText", "AI に渡す形でコピー") +
        menuItem("link:" + x, "external", "元のページを開く") +
        "<hr>" +
        menuItem("remove:" + x, "trash", "削除"),
      pt,
    );
  }
  $("#searchbox").innerHTML =
    I("search", 16) +
    '<input id="query" aria-label="手順書とクリップを検索" placeholder="手順書を検索"><kbd id="slash">/</kbd>' +
    B("qclear", "close", "検索をクリア");
  $("[data-a=qclear]").id = "qclear";
  $(".foot").innerHTML =
    B("load", "folder", "手順書を読み込む", "", "手順書を読み込む") +
    B("reloadtree", "refresh", "一覧を更新");
  $("#query").oninput = treeRender;
  document.addEventListener("click", (e) => {
    let el = e.target.closest("[data-a]");
    if (el) {
      action(el.dataset.a, el);
      return;
    }
    let a = e.target.closest("a");
    if (a) {
      e.preventDefault();
      toast("デモではリンクを開きません");
    }
    if (e.target === modal) closeDialog();
    if (!e.target.closest("#pop")) closeMenu();
    if (win.innerWidth <= 840 && e.target.closest("#main")) {
      document.body.classList.add("noside");
      head();
    }
  });
  document.addEventListener("contextmenu", (e) => {
    const r = e.target.closest("[data-file]"),
      c = e.target.closest(".card");
    if (!r && !c) return;
    e.preventDefault();
    const pt = { x: e.clientX, y: e.clientY };
    if (r) fileMenu(r.dataset.file, r, pt);
    else postMenu(c.dataset.id, c, pt);
  });
  document.addEventListener("pointerover", (e) => {
    let el = e.target.closest("[data-tip]");
    if (!el || el.contains(e.relatedTarget)) return;
    win.clearTimeout(tipTimer);
    tipTimer = win.setTimeout(() => {
      if (!el.matches(":hover") || modal.open) return;
      let r = el.getBoundingClientRect(),
        t = $("#tip");
      t.innerText = el.dataset.tip;
      t.hidden = false;
      t.style.top = (r.bottom + 40 > win.innerHeight ? r.top - t.offsetHeight - 6 : r.bottom + 6) + "px";
      t.style.left =
        Math.max(
          5,
          Math.min(win.innerWidth - t.offsetWidth - 6, r.x + r.width / 2 - t.offsetWidth / 2),
        ) + "px";
    }, 500);
  });
  document.addEventListener("pointerout", (e) => {
    let el = e.target.closest("[data-tip]");
    if (el && !el.contains(e.relatedTarget)) {
      win.clearTimeout(tipTimer);
      $("#tip").hidden = true;
    }
  });
  document.addEventListener("change", (e) => {
    let d = e.target.closest(".card details");
    if (d) item(d.closest(".card").dataset.id).expanded = d.open;
  });
  document.addEventListener(
    "toggle",
    (e) => {
      let d = e.target;
      if (d.matches(".card details") && d.isConnected)
        item(d.closest(".card").dataset.id).expanded = d.open;
    },
    true,
  );
  document.addEventListener("paste", (e) => {
    if (auto && cur().clip && !modal.open && !e.target.closest("input,textarea")) {
      let v = e.clipboardData.getData("text");
      if (/^https?:/.test(v)) {
        importer(v);
        dialogFn();
      }
    }
  });
  document.addEventListener("keydown", (e) => {
    if (e.isComposing) return;
    let key = e.key,
      ctrl = e.ctrlKey || e.metaKey,
      input = e.target.matches("input,textarea,select");
    function act(x) {
      e.preventDefault();
      action(x);
    }
    if (modal.open) {
      if (modal.classList.contains("light") && key.startsWith("Arrow"))
        act(key === "ArrowLeft" ? "imgprev" : "imgnext");
      if (key === "Enter" && e.target.tagName === "INPUT" && dialogFn) act("confirm");
      return;
    }
    if (!pop.hidden) {
      if (key === "Escape") {
        closeMenu();
        trigger?.focus();
        return;
      }
      if (["ArrowDown", "ArrowUp"].includes(key)) {
        e.preventDefault();
        let a = all("#pop button");
        a[
          (a.indexOf(document.activeElement) + (key === "ArrowDown" ? 1 : -1) + a.length) % a.length
        ].focus();
        return;
      }
    }
    if (key === "Escape") {
      if ($("#findbar")) act("clearfind");
      else if (input && e.target.id === "query") act("qclear");
      else if (input && e.target.id === "cq") act("clearclip");
      else if (editing) act("discard");
      else if (focusMode) act("focus");
      else if (win.innerWidth <= 840 && !document.body.classList.contains("noside")) act("side");
      return;
    }
    if (ctrl && key.toLowerCase() === "s" && editing) return act("save");
    if (ctrl && key.toLowerCase() === "e" && !cur().clip) return act("edit");
    if (ctrl && key.toLowerCase() === "f" && !editing) return act("find");
    if (e.target.id === "findinput" && key === "Enter") return act(e.shiftKey ? "hitprev" : "hitnext");
    if (e.target.id === "query" && ["Enter", "ArrowDown"].includes(key)) {
      e.preventDefault();
      let r = tree.querySelector(".row button");
      if (key === "Enter") r?.click();
      else r?.focus();
      return;
    }
    if (input) return;
    if (e.target.closest(".tabs") && ["ArrowLeft", "ArrowRight"].includes(key)) {
      let t = all(".tab"),
        i = t.indexOf(e.target);
      e.preventDefault();
      t[(i + (key === "ArrowLeft" ? -1 : 1) + t.length) % t.length].click();
      return;
    }
    if (key === "?") return act("help");
    if (key === "F11") return act("focus");
    if (key === "/" || (ctrl && key.toLowerCase() === "k")) {
      e.preventDefault();
      document.body.classList.remove("noside");
      head();
      $("#query").focus();
      return;
    }
    if (e.altKey && ["ArrowLeft", "ArrowRight"].includes(key))
      return act(key === "ArrowLeft" ? "prev" : "next");
    if (ctrl && key.toLowerCase() === "z" && undo) return act("undo");
    if (e.target.closest("#tree") && key.startsWith("Arrow")) {
      e.preventDefault();
      let a = all("#tree .row button:first-child"),
        i = a.indexOf(document.activeElement);
      if (key === "ArrowUp" || key === "ArrowDown")
        a[Math.min(a.length - 1, Math.max(0, i + (key === "ArrowUp" ? -1 : 1)))].focus();
      else if (
        (key === "ArrowRight" && a[i]?.ariaExpanded === "false") ||
        (key === "ArrowLeft" && a[i]?.ariaExpanded === "true")
      )
        a[i].click();
      else if (key === "ArrowLeft")
        a[i]?.closest(".branch")?.previousElementSibling?.firstElementChild.focus();
      else if (key === "ArrowRight") a[i + 1]?.focus();
      return;
    }
    if (cur().clip && ["ArrowUp", "ArrowDown"].includes(key)) {
      let c = e.target.closest(".card");
      if (c && e.altKey) return act((key === "ArrowUp" ? "up:" : "down:") + c.dataset.id);
      let a = all(".card"),
        j = a.indexOf(c);
      e.preventDefault();
      a[Math.max(0, Math.min(a.length - 1, j + (key === "ArrowUp" ? -1 : 1)))]?.focus();
    }
  });
  let grip = $("#grip"),
    setWidth = (x) =>
      document.documentElement.style.setProperty("--left", Math.min(390, Math.max(218, x)) + "px");
  grip.onpointerdown = (e) => {
    grip.setPointerCapture(e.pointerId);
    $("#layout").style.transition = "none";
  };
  grip.onpointermove = (e) => {
    if (grip.hasPointerCapture(e.pointerId)) setWidth(e.clientX);
  };
  grip.onlostpointercapture = () => ($("#layout").style.transition = "");
  grip.onkeydown = (e) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      setWidth($("#side").offsetWidth + (e.key === "ArrowRight" ? 12 : -12));
    }
  };
  grip.ondblclick = () => setWidth(264);
  let mobile = win.matchMedia("(max-width:840px)");
  mobile.onchange = () => {
    document.body.classList.toggle("noside", mobile.matches || focusMode);
    head();
  };
  document.body.classList.toggle("noside", mobile.matches);
  render();
  if (win.location.hash === "#notices") tryNotices();
}
