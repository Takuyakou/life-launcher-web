import "@fontsource-variable/inter";
import "@fontsource-variable/noto-sans-jp";
import "./site.css";
import { $, $$, I, esc, motionPref } from "./dom";
import { fmt, advanceTimer, displayedSeconds } from "./timer";
import { drawCard, themeSwitch } from "./scenery";
import "./intro";
import { openGuide } from "./guide/frame";
const M = $("#modal"),
  B = (a, title, cl = "", icon = "", alt = "") =>
    '<button class="' +
    cl +
    '" data-a="' +
    a +
    '" ' +
    (alt ? 'aria-label="' + alt + '" title="' + alt + '"' : "") +
    ">" +
    I(icon) +
    title +
    "</button>";
let ticker;
let items, today, done, cur, tab, hide, clock, size, view, logs, fast, pending, notice;
function reset() {
  endRow(true);
  cancelFilter();
  for (const panel of document.querySelectorAll(".panelStack [role=tabpanel]")) panel.scrollTop = 0;
  order = [
    [0, 1, 2, 3, 4, 5],
    [6, 7],
  ];
  if ($("#list")) $("#list").innerHTML = "";
  items = [
    ["連絡", "メールを1通だけ返す", "mail", "#8bbcff", "受信トレイ"],
    ["読書", "気になっていた本を1ページ読む", "book", "#efb881", "読書メモ"],
    ["暮らし", "机の上を片づける", "home", "#85d7aa", "片づけリスト"],
    ["買い物", "夕飯の買い物リストを書く", "cart", "#71cba9", "買い物メモ"],
    ["運動", "筋トレを1セットする", "dumbbell", "#c8acf7", "筋トレ動画"],
    ["休憩", "肩まわりのストレッチをする", "heart", "#f39caa", "動画"],
    ["写真", "週末に撮った写真を5枚選ぶ", "grid", "#e8ab70", "アルバム"],
    ["旅行", "旅先の候補を調べる", "mountain", "#90bde9", "行きたい場所"],
  ];
  today = [0, 1, 2];
  done = [2];
  cur = 0;
  tab = 0;
  hide = true;
  clearInterval(ticker);
  clock = null;
  size = "";
  view = "home";
  fast = true;
  logs = [[2, 300]];
  pending = false;
  $("#guide").innerHTML = "";
  $("#hint").classList.remove("visible");
  M.close();
  switchView("home");
  speedLabel();
}
function hint(s) {
  let h = $("#hint");
  clearTimeout(notice);
  h.innerText = s;
  h.classList.add("visible");
  notice = setTimeout(() => h.classList.remove("visible"), 2900);
}
function dialog(title, html) {
  M.innerHTML =
    "<div class=between><h3 id=dialog-title>" +
    title +
    "</h3>" +
    B("close", "", "close", "close", "閉じる") +
    "</div>" +
    html;
  if (!M.open) M.showModal();
}
function dismiss() {
  M.close();
  if (pending) {
    pending = false;
    finish();
  }
}
function finish() {
  if (!clock) return;
  clock.paused = true;
  pending = false;
  if (view === "home") syncTimer();
  dialog(
    "おつかれさまでした。",
    "<p>" +
      esc(items[cur][1]) +
      "</p><div class=actions>" +
      B("continue", "5分続ける", "normal", "play") +
      B("end", "ここで終わる", "quick", "check") +
      "</div>",
  );
}
function syncTimer() {
  clearInterval(ticker);
  if (clock && !clock.paused) ticker = setInterval(update, 120);
  showTime();
  for (const node of document.querySelectorAll("#launch .idle")) node.inert = !!clock;
  for (const node of document.querySelectorAll("#launch .running")) node.inert = !clock;
  const pause = $("#launch [data-a=pause]");
  if (pause) pause.innerHTML = clock?.paused ? I("play") + "再開" : I("pause") + "一時停止";
}
function start(sec) {
  if (clock) return;
  clock = { duration: sec, elapsed: 0, paused: false, at: performance.now() };
  syncTimer();
  hint("「" + items[cur][4] + "」を開いて開始しました（デモ）");
}
function update() {
  if (!clock || clock.paused) return;
  if (advanceTimer(clock, performance.now(), fast)) {
    clearInterval(ticker);
    if (M.open) pending = true;
    else finish();
  }
  showTime();
}
function showTime() {
  if (!clock) return;
  const time = $("#time"),
    label = fmt(displayedSeconds(clock));
  if (time && time.textContent !== label) time.textContent = label;
}

function paint() {
  const [name, title, ic, t, file] = items[cur],
    m = items[cur][5] || 25;
  $("#launch").className = "launch " + size;
  $("#launch").style.setProperty("--t", t);
  $("#launch").innerHTML =
    `<canvas class=sky width=1400 height=600></canvas><div class=between><span class=label>今やる一手 <span class=project>${I(ic)}${esc(name)}</span></span><div class=group>${size ? B("restore", "戻る", "box", "collapse", "元に戻す") : B("mini", "ミニ", "box", "miniMode", "ミニ表示") + B("expanded", "拡大", "box", "maximize", "拡大表示")}</div></div>
 <h3>${esc(title)}</h3>
 <div class=readout>${size ? "" : B("file", esc(file), "file box idle", ic)}<strong class="time running" id=time>00:00</strong></div>
 <div class=timerControls>
 <div class="start idle">${B("short", "5分で始める", "quick", "play") + B("minutes", m + "分", "normal", "", "上下ドラッグで分数変更") + B("long", "", "normal", "play", m + "分で開始") + B("count", "計測", "box measure", "clock", "時間を計測") + B("other", "他の一手", "more box", "refresh", "他の一手")}</div>
 <div class="start running">${B("pause", "一時停止", "normal", "pause") + B("stop", "終了", "box", "stop")}</div>
 </div>`;
  drawCard($(".sky"));
  syncTimer();
  $("#today").hidden = size === "expanded";
  $("#home").classList.toggle("isMini", size === "mini");
  $("#today").innerHTML =
    "<div class=between><strong>今日の3件</strong><small>" +
    done.filter((i) => today.includes(i)).length +
    " / " +
    today.length +
    " 完了</small></div>" +
    today
      .map((i) => {
        let [n, s, , t] = items[i],
          d = done.includes(i);
        return `<button class="task ${d ? "done" : ""}" data-a="pick:${i}" data-color="${t}"><span class=circle>${d ? I("check") : ""}</span><span><b>${esc(n)}</b>${d ? "<s>" + esc(s) + "</s>" : esc(s)}</span>${d ? "" : "<span class=choose>選ぶ</span>"}</button>`;
      })
      .join("") +
    (today.length < 3 ? B("picker", "今日やるものを選ぶ", "box", "add") : "");
  $("#list").hidden = size === "expanded";
  renderLists();
}
// Capture moving rows too, so a second toggle can reverse mid-animation.
const foldFull = "inset(0% 0%)",
  foldShut = "inset(50% 0%)";
function cancelFilter() {
  const stack = $(".panelStack");
  if (!stack) return;
  for (const a of stack.getAnimations({ subtree: true })) if (a.id === "fold") a.cancel();
  stack.querySelectorAll("[data-exit]").forEach((el) => el.remove());
}
function toggleTodayFilter() {
  endRow(true);
  const panel = $("#p" + tab),
    stack = panel.parentElement;
  const before = new Map();
  if (!motionPref.matches) {
    for (const node of [...panel.children, ...stack.querySelectorAll("[data-exit]")]) {
      const css = getComputedStyle(node);
      before.set(node.dataset.id ?? node.dataset.exit, {
        node,
        rect: node.getBoundingClientRect(),
        opacity: +css.opacity,
        clipPath: css.clipPath === "none" ? foldFull : css.clipPath,
      });
    }
  }
  cancelFilter();
  const ids = panel.dataset.ids;
  hide = !hide;
  renderLists();
  if (!before.size || ids === panel.dataset.ids) return;
  const view = stack.getBoundingClientRect();
  const options = { id: "fold", duration: hide ? 240 : 285, easing: "cubic-bezier(.35,0,.25,1)" };
  const after = new Map(
    [...panel.children].map((node) => [node.dataset.id, { node, rect: node.getBoundingClientRect() }]),
  );
  let gap;
  for (const [id, { node, rect, opacity, clipPath }] of before) {
    const next = after.get(id);
    if (next) {
      gap = next.rect.bottom;
      continue;
    }
    if (id == null || rect.bottom <= view.top || rect.top >= view.bottom) continue;
    gap ??= Math.max(view.top, rect.top);
    const copy = node.cloneNode(true);
    for (const key of ["id", "a"]) delete copy.dataset[key];
    copy.dataset.exit = id;
    copy.inert = true;
    copy.setAttribute("aria-hidden", "true");
    Object.assign(copy.style, {
      top: rect.top - view.top + "px",
      left: rect.left - view.left + "px",
      width: rect.width + "px",
      height: rect.height + "px",
    });
    stack.append(copy);
    const exit = copy.animate(
      [
        { translate: "0 0", opacity, clipPath },
        { translate: "0 " + (gap - rect.top - rect.height / 2) + "px", opacity: 0, clipPath: foldShut },
      ],
      { ...options, fill: "forwards" },
    );
    exit.onfinish = () => copy.remove();
  }
  let origin;
  for (const [id, { node, rect }] of after) {
    const prev = before.get(id);
    if (prev) origin = prev.rect.bottom;
    origin ??= rect.top;
    const y = prev ? prev.rect.top - rect.top : origin - rect.top - rect.height / 2;
    if (y === 0 && prev?.opacity === 1 && prev.clipPath === foldFull) continue;
    node.animate(
      [
        {
          translate: "0 " + y + "px",
          opacity: prev?.opacity ?? 0,
          clipPath: prev?.clipPath ?? foldShut,
        },
        { translate: "0 0", opacity: 1, clipPath: foldFull },
      ],
      options,
    );
  }
}
function renderLists() {
  const groupRows = (mode) => order[mode].filter((i) => !hide || !today.includes(i));
  const groups = [groupRows(0), groupRows(1)];
  if (!$(".tabs"))
    $("#list").innerHTML =
      `<div class="flex tabs"><div class="tabhost" role=tablist aria-label="候補の種類"><button type=button class=tab id=t0 role=tab data-a="tab:0" aria-controls=p0>次の一手 <i></i></button><button type=button class=tab id=t1 role=tab data-a="tab:1" aria-controls=p1>やりたいこと <i></i></button><span class=slider></span></div><button class=toggle role=switch data-a=hide><i></i>今日の3件を隠す</button>${B("add", "", "box add", "add", "一手を追加")}</div><div class=panelStack><div role=tabpanel aria-labelledby=t0 id=p0></div><div role=tabpanel aria-labelledby=t1 id=p1></div></div>`;
  $(".toggle").setAttribute("aria-checked", hide);
  for (const [idx, group] of groups.entries()) {
    $("#t" + idx + " i").textContent = group.length;
    const panel = $("#p" + idx),
      ids = group.join(",") + "|" + today.join(",");
    if (panel.dataset.ids !== ids) {
      const y = panel.scrollTop;
      panel.dataset.ids = ids;
      panel.innerHTML =
        group.map((i) => row(i)).join("") || "<p class=dim>すべて今日の3件に入っています。</p>";
      panel.scrollTop = y;
    }
  }
  syncTab();
}
function syncTab() {
  if ($("#t" + tab).getAttribute("aria-selected") !== "true") cancelFilter();
  for (let i = 0; i < 2; i++) {
    const selected = tab === i,
      btn = $("#t" + i);
    btn.classList.toggle("sel", selected);
    btn.tabIndex = selected ? 0 : -1;
    btn.setAttribute("aria-selected", selected);
    $("#p" + i).inert = !selected;
  }
  alignLine();
}
function alignLine() {
  const b = $("#t" + tab);
  if (!b || !b.offsetWidth) return;
  const line = $(".slider");
  line.style.width = b.offsetWidth * 0.76 + "px";
  line.style.transform = "translateX(" + (b.offsetLeft + b.offsetWidth * 0.12) + "px)";
}
new ResizeObserver(alignLine).observe($("#list"));
document.fonts.ready.then(alignLine);
$("#list").addEventListener("keydown", (e) => {
  if (e.target.matches("[role=tab]") && ["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) {
    e.preventDefault();
    tab = e.key === "Home" ? 0 : e.key === "End" ? 1 : 1 - tab;
    syncTab();
    $("#t" + tab).focus({ preventScroll: true });
  }
});
function row(i, mode = "put") {
  let [n, s, k, t] = items[i];
  return `<button class=item data-id="${i}" aria-keyshortcuts="Shift+ArrowUp Shift+ArrowDown" data-color="${t}" data-a="${mode}:${i}"><i class=handle title="上下にドラッグして並べ替え" aria-hidden=true>${I("grip")}</i><span>${I(k)}</span><b>${esc(n)}</b><span>${esc(s)}</span><span class=tail>${mode === "pick" ? "選ぶ" : today.includes(i) ? "設定済み" : "＋ 今日へ"}</span></button>`;
}
const notes = [
  ["今やる一手", "「5分で始める」を押すと、30倍速なら10秒で終了します。"],
  ["今日の3件", "取り組む一手を選びます。タイマーで作業を終えると、完了の印が付きます。"],
  [
    "次の一手・やりたいこと",
    "左のつまみを上下にドラッグして並べ替え。「＋ 今日へ」で今日の3件に入れられます。",
  ],
  [
    "辞書・ショートカット",
    "作業に使うアプリや資料をまとめておく場所です。デモでは開く動きを再現します。",
  ],
];
$("#notes").innerHTML = notes
  .map(
    ([title, txt], i) =>
      `<button data-a="lit:${i + 1}" data-note="${i + 1}"><b><i>0${i + 1}</i>${title}</b><span>${txt}</span></button>`,
  )
  .join("");
function switchView(v) {
  view = v;
  for (let id of ["home", "records", "guide"]) $("#" + id).hidden = v !== id;
  $$(".navtab").forEach((e) => {
    e.classList.toggle("active", e.dataset.a === v);
    e.setAttribute("aria-pressed", String(e.dataset.a === v));
  });
  $("#notes").hidden = v !== "home";
  if (v === "home") paint();
  if (v === "records")
    $("#records").innerHTML =
      "<h2>今日やったこと</h2><small>合計</small> <strong class=time>" +
      fmt(logs.reduce((a, b) => a + b[1], 0)) +
      "</strong><div class=bar><i></i></div>" +
      logs
        .map(
          ([id, s]) =>
            '<div class="between log"><span data-color="' +
            items[id][3] +
            '">' +
            esc(items[id][1]) +
            "</span><b>" +
            fmt(s) +
            "</b></div>",
        )
        .join("") +
      '<p class="back">' +
      B("home", "ホームへ戻る", "box", "back") +
      "</p>";
  if (v === "records")
    $("#records .bar i").style.width = Math.min(100, logs.reduce((a, b) => a + b[1], 0) / 18) + "%";
  if (v === "guide" && !$("#guideframe")) openGuide($("#guide"));
}
function pick(i) {
  if (clock && i !== cur) {
    hint("タイマーを終了すると切り替えられます");
    return;
  }
  if (done.includes(i)) {
    hint("この一手は完了しています");
    return;
  }
  cur = i;
  switchView("home");
}
function put(i) {
  if (today.includes(i)) {
    hint("今日の3件に入っています");
    return;
  }
  if (today.length < 3) {
    today.push(i);
    paint();
    return;
  }
  const ok = today.filter((j) => !done.includes(j) && (!clock || j !== cur));
  if (!ok.length) {
    hint("完了済み・実行中の一手は入れ替えられません");
    return;
  }
  dialog(
    "どの一手と入れ替えますか？",
    "<p>「" +
      esc(items[i][1]) +
      "」を今日の3件に入れます。</p>" +
      ok.map((j) => B("swap:" + i + ":" + j, esc(items[j][1]), "choice", items[j][2])).join(""),
  );
}
function speedLabel() {
  $("#speed .onoff").textContent = fast ? "ON" : "OFF";
  $("#speed").setAttribute("aria-checked", fast);
}

function focusZone(i) {
  $$(".lit").forEach((e) => e.classList.remove("lit"));
  if (!i) return;
  let el = $('[data-zone="' + i + '"]');
  if (!el.offsetWidth && i == 4) el = $(".finder");
  el.classList.add("lit");
  $('[data-note="' + i + '"]').classList.add("lit");
}
let flash,
  highlightUntil = 0;
for (let el of $$("[data-note],[data-zone]")) {
  const on = () => {
    if (performance.now() < highlightUntil) return;
    clearTimeout(flash);
    focusZone(el.dataset.note || el.dataset.zone);
  };
  for (let ev of ["pointerenter", "focusin"]) el.addEventListener(ev, on);
  for (let ev of ["pointerleave", "focusout"])
    el.addEventListener(ev, () => {
      if (performance.now() < highlightUntil) return;
      clearTimeout(flash);
      flash = setTimeout(() => focusZone(), 100);
    });
}
$(".keyphrase").addEventListener("click", (event) => {
  event.preventDefault();
  size = "";
  switchView("home");
  $("#demo").scrollIntoView({ block: "start" });
  highlightUntil = performance.now() + 1000;
  clearTimeout(flash);
  focusZone(1);
  if (event.detail === 0)
    $(clock ? '#launch button[data-a="pause"]' : '#launch button[data-a="short"]').focus({
      preventScroll: true,
    });
  flash = setTimeout(() => focusZone(), 1950);
});

function find() {
  dialog(
    "一手を検索",
    '<p><input id=query aria-label="検索" placeholder="プロジェクトや一手の名前"></p><div id=results></div>',
  );
  const updateResults = () =>
    ($("#results").innerHTML =
      items
        .map((x, i) =>
          x.join(" ").includes($("#query").value) ? B("pick:" + i, esc(x[1]), "choice", x[2]) : "",
        )
        .join("") || "<p>見つかりません</p>");
  $("#query").oninput = updateResults;
  $("#query").focus();
  updateResults();
}
function choices() {
  return items
    .map((x, i) => (today.includes(i) ? "" : B("put:" + i, esc(x[1]), "choice", x[2])))
    .join("");
}
function changeMinutes(n, el) {
  let m = Math.max(5, Math.min(120, n));
  items[cur][5] = m;
  el.textContent = m + "分";
  let btn = el.nextElementSibling;
  btn.title = m + "分で開始";
  btn.setAttribute("aria-label", btn.title);
}
let dragging = null,
  moved = false;
document.addEventListener("pointerdown", (e) => {
  moved = false;
  let b = e.target.closest("[data-a=minutes]");
  if (!b) return;
  dragging = [e.clientY, items[cur][5] || 25, b];
  b.setPointerCapture(e.pointerId);
});
document.addEventListener("pointermove", (e) => {
  if (!dragging) return;
  const [y, n, b] = dragging;
  let step = Math.round((y - e.clientY) / 14);
  if (step) moved = true;
  changeMinutes(n + step * 5, b);
});
for (let ev of ["pointerup", "pointercancel"]) document.addEventListener(ev, () => (dragging = null));
$("#app").addEventListener(
  "wheel",
  (e) => {
    const b = e.target.closest("[data-a=minutes]");
    if (!b) return;
    e.preventDefault();
    changeMinutes((items[cur][5] || 25) - Math.sign(e.deltaY) * 5, b);
  },
  { passive: false },
);
let lastKey = false;
const Afocus = (a) => $('[data-a="' + a + '"]').focus({ preventScroll: true });
document.addEventListener("pointerdown", () => (lastKey = false));
document.addEventListener("keydown", () => (lastKey = true));
function action(a) {
  let [k, v, j] = a.split(":"),
    i = +v;
  switch (k) {
    case "prev":
    case "next":
    case "theme":
      themeSwitch(k === "prev" ? -1 : 1);
      if ($("#label").getBoundingClientRect().bottom < 0) hint($("#label").textContent);
      break;
    case "home":
    case "guide":
    case "records":
      switchView(k);
      break;
    case "speed":
      update();
      fast = !fast;
      speedLabel();
      break;
    case "reset":
      reset();
      hint("デモを初期状態に戻しました");
      break;
    case "mini":
    case "expanded":
    case "restore":
      size = k === "restore" ? "" : k;
      paint();
      if (k === "restore" && $("#app").getBoundingClientRect().bottom < 100) $("#demo").scrollIntoView();
      break;
    case "short":
      start(300);
      if (lastKey) Afocus("pause");
      break;
    case "long":
      start((items[cur][5] || 25) * 60);
      if (lastKey) Afocus("pause");
      break;
    case "count":
      start(0);
      if (lastKey) Afocus("pause");
      break;
    case "minutes":
      if (moved) {
        moved = false;
        break;
      }
      dialog(
        "タイマーの分数",
        "<p>この一手に使う時間を選んでください。</p>" +
          [10, 15, 20, 25, 30, 45, 60]
            .map((m) => B("minute:" + m, m + "分", "choice", "clock"))
            .join(""),
      );
      break;
    case "minute":
      items[cur][5] = i;
      paint();
      dismiss();
      break;
    case "pause":
      if (!clock) break;
      if (clock.paused) {
        if (clock.duration && clock.elapsed >= clock.duration) {
          finish();
          break;
        }
        clock.paused = false;
        clock.at = performance.now();
      } else {
        update();
        clock.paused = true;
      }
      syncTimer();
      if (lastKey) Afocus("pause");
      break;
    case "stop":
      if (clock) {
        update();
        if (M.open) break;
        clock.paused = true;
        syncTimer();
        dialog(
          "ここで終わりますか？",
          "<p>取り組んだ時間を記録します。</p><div class=actions>" +
            B("resume", "続ける", "normal", "play") +
            B("end", "終了して記録", "quick", "check") +
            "</div>",
        );
      }
      break;
    case "continue":
    case "resume":
      if (k === "continue") clock.duration += 300;
      clock.paused = false;
      clock.at = performance.now();
      dismiss();
      if (view === "home") syncTimer();
      else switchView("home");
      break;
    case "end":
      if (!clock) break;
      logs.unshift([cur, Math.max(1, Math.round(clock.elapsed))]);
      clearInterval(ticker);
      clock = null;
      if (today.includes(cur) && !done.includes(cur)) done.push(cur);
      cur =
        today.find((i) => !done.includes(i)) ??
        items.findIndex((x, i) => !done.includes(i) && !today.includes(i));
      if (cur < 0) cur = 0;
      size = "";
      M.close();
      switchView("home");
      hint(
        today.every((i) => done.includes(i))
          ? "今日の3件をすべて終えました！"
          : "今日の記録に追加しました",
      );
      break;
    case "close":
      dismiss();
      if (clock?.paused) syncTimer();
      break;
    case "file":
      dialog(
        esc(items[cur][4]),
        "<p>" +
          esc(items[cur][1]) +
          "</p><p>Windows版では、この一手に紐づけたファイルやアプリを開きます。</p>" +
          B("read", "手順書を見てみる", "box", "book"),
      );
      break;
    case "read":
      dismiss();
      switchView("guide");
      break;
    case "link":
      dismiss();
      hint("「" + v + "」を開きました（デモ）");
      break;
    case "dict":
      dialog(
        "辞書",
        "<p>よく使うアプリと資料</p>" +
          ["メール", "メモ", "写真フォルダ", "カレンダー", "天気予報"]
            .map((n) => B("link:" + n, n, "choice", "external"))
            .join(""),
      );
      break;
    case "find":
      find();
      break;
    case "tab":
      if (tab !== i) {
        tab = i;
        syncTab();
      }
      break;
    case "hide":
      toggleTodayFilter();
      break;
    case "add":
      dialog(
        "一手を追加",
        '<p><input maxlength=30 aria-label="次にやること" placeholder="次にやること" id=entry></p>' +
          B("save", "追加する", "quick", "add"),
      );
      $("#entry").focus();
      break;
    case "save":
      if (!$("#entry").value.trim()) return;
      order[tab].push(items.length);
      items.push(["自由メモ", $("#entry").value.trim(), "edit", "#f2c993", "メモ", 25, tab]);
      paint();
      dismiss();
      if (!M.open) {
        const added = $("#p" + tab + " .item:last-child");
        added?.scrollIntoView({ block: "nearest" });
        if (lastKey) added?.focus({ preventScroll: true });
      }
      break;
    case "other": {
      let row = items.map((x, i) => i).filter((i) => !done.includes(i) && i !== cur);
      pick(row.find((i) => i > cur) ?? row[0] ?? cur);
      break;
    }
    case "picker":
      dialog("今日やるものを選ぶ", choices());
      break;
    case "pick":
      dismiss();
      pick(i);
      break;
    case "put":
      if (M.open) dismiss();
      put(i);
      break;
    case "swap":
      today[today.indexOf(+j)] = i;
      if (cur === +j) cur = i;
      paint();
      dismiss();
      hint("今日の3件を入れ替えました");
      break;
    case "lit": {
      highlightUntil = performance.now() + 850;
      clearTimeout(flash);
      focusZone(i);
      let z = $('[data-zone="' + i + '"]');
      if (!z.offsetWidth) {
        if (i === 4) {
          action("dict");
          return;
        }
        size = "";
        paint();
      }
      if (z.getBoundingClientRect().top < 0 || z.getBoundingClientRect().bottom > innerHeight)
        z.scrollIntoView({ block: "center" });
      flash = setTimeout(() => focusZone(), 1600);
      break;
    }
  }
}
document.addEventListener("click", (e) => {
  let el = e.target.closest("[data-a]");
  if (el) action(el.dataset.a);
});
M.oncancel = (e) => {
  e.preventDefault();
  dismiss();
};
document.addEventListener("keydown", (e) => {
  if (M.open) {
    if (!e.isComposing && e.key === "Enter" && e.target.id === "entry") action("save");
    return;
  }
  if (e.key === "Escape" && size) action("restore");
  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    if (e.target.matches(".item,.task")) {
      let buttons = $$("[role=tabpanel]:not([inert]) .item,.task");
      let idx = buttons.indexOf(e.target);
      e.preventDefault();
      buttons[idx + (e.key === "ArrowDown" ? 1 : -1)]?.focus();
    }
  }
  if (e.ctrlKey && e.key === "f" && $("#app").contains(e.target)) {
    e.preventDefault();
    find();
  }
});
let order,
  dragRow = null,
  blockClick = false;
const panelIds = (p) => [...p.children].map((b) => Number(b.dataset.id));
function commitMove(panel, from, to, keyboard = false) {
  const ids = panelIds(panel);
  if (from === to || from < 0 || to < 0 || to >= ids.length) return;
  const filtered = new Set(ids),
    [id] = ids.splice(from, 1);
  ids.splice(to, 0, id);
  let at = 0;
  order[tab] = order[tab].map((k) => (filtered.has(k) ? ids[at++] : k));
  renderLists();
  const node = panel.querySelector('[data-id="' + id + '"]');
  if (keyboard && node) {
    node.focus({ preventScroll: true });
    const r = node.getBoundingClientRect(),
      v = panel.getBoundingClientRect();
    panel.scrollTop += Math.min(0, r.top - v.top) + Math.max(0, r.bottom - v.bottom);
  }
  $("#sortStatus").textContent = items[id][0] + "を" + (to + 1) + "番目に移動しました";
}
function endRow(cancel) {
  let z = dragRow;
  if (!z) return;
  dragRow = null;
  cancelAnimationFrame(z.autoFrame);
  if (z.el.hasPointerCapture(z.id)) z.el.releasePointerCapture(z.id);
  if (!z.active) return;
  blockClick = true;
  document.body.classList.remove("sorting");
  z.panel.classList.remove("dragPanel");
  z.el.classList.remove("grabbed");
  const pos = z.el.getBoundingClientRect().top;
  z.rows.forEach((b) => b.style.removeProperty("transform"));
  if (!cancel && z.tab === tab && z.panel.isConnected && z.el.isConnected) {
    commitMove(z.panel, z.from, z.to);
  }
  const node = z.panel.querySelector('[data-id="' + z.el.dataset.id + '"]');
  if (node && !motionPref.matches && node.isConnected) {
    const d = pos - node.getBoundingClientRect().top;
    node.animate([{ transform: "translateY(" + d + "px)" }, { transform: "translateY(0)" }], {
      duration: 155,
      easing: "cubic-bezier(.23,1,.32,1)",
    });
  }
}
function previewRow(e) {
  const z = dragRow;
  if (!z || z.id !== e.pointerId) return;
  if (!z.el.isConnected || z.tab !== tab || M.open) {
    endRow(true);
    return;
  }
  const dy = e.clientY - z.y + z.panel.scrollTop - z.scroll;
  if (!z.active) {
    if (Math.hypot(e.clientX - z.x, dy) < 6) return;
    z.active = true;
    document.body.classList.add("sorting");
    z.panel.classList.add("dragPanel");
    z.el.classList.add("grabbed");
  }
  const r = z.panel.getBoundingClientRect();
  const localY = e.clientY + z.panel.scrollTop - z.scroll;
  z.inside =
    e.clientY >= r.top - 12 &&
    e.clientY <= r.bottom + 12 &&
    e.clientX >= r.left - 12 &&
    e.clientX <= r.right + 12;
  cancelAnimationFrame(z.autoFrame);
  if (z.inside && e.type !== "pointerup") {
    const speed = e.clientY < r.top + 26 ? -5 : e.clientY > r.bottom - 26 ? 5 : 0;
    if (speed)
      z.autoFrame = requestAnimationFrame(() => {
        if (z !== dragRow) return;
        const was = z.panel.scrollTop;
        z.panel.scrollTop += speed;
        if (was !== z.panel.scrollTop) previewRow(e);
      });
  }
  let to = z.from;
  if (z.inside) {
    const idx = z.bounds.findIndex((b) => localY <= b.bottom);
    to = idx === -1 ? z.rows.length - 1 : idx;
  }
  z.to = to;
  const rect = z.bounds[z.from];
  const offset = Math.max(
    z.bounds[0].top - rect.top,
    Math.min(z.bounds.at(-1).bottom - rect.bottom, dy),
  );
  z.rows.forEach((b, i) => {
    const jump =
      i === z.from
        ? offset
        : i > z.from && i <= to
          ? -rect.height
          : i < z.from && i >= to
            ? rect.height
            : 0;
    b.style.transform = "translateY(" + jump + "px)";
  });
}
document.addEventListener(
  "pointerdown",
  (e) => {
    blockClick = false;
    const el = e.target.closest(".item");
    if (!el || !e.isPrimary || e.button !== 0 || dragRow || M.open) return;
    if (e.pointerType === "touch" && !e.target.closest(".handle")) return;
    const panel = el.parentElement,
      rows = [...panel.children],
      from = rows.indexOf(el);
    if (panel.getAnimations({ subtree: true }).some((a) => a.id === "fold")) cancelFilter();
    if (rows.length < 2) return;
    el.setPointerCapture(e.pointerId);
    dragRow = {
      el,
      panel,
      rows,
      scroll: panel.scrollTop,
      from,
      to: from,
      x: e.clientX,
      y: e.clientY,
      tab,
      id: e.pointerId,
      bounds: rows.map((b) => b.getBoundingClientRect()),
    };
  },
  true,
);
document.addEventListener("pointermove", previewRow);
document.addEventListener("pointerup", (e) => {
  if (e.pointerId !== dragRow?.id) return;
  previewRow(e);
  endRow(!dragRow?.inside);
});
for (const type of ["pointercancel", "lostpointercapture"])
  document.addEventListener(type, (e) => {
    if (e.pointerId === dragRow?.id) endRow(true);
  });
for (const type of ["blur", "scroll", "resize"]) window.addEventListener(type, () => endRow(true));
document.addEventListener(
  "click",
  (e) => {
    if (e.detail && (blockClick || e.target.closest(".handle"))) {
      blockClick = false;
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  },
  true,
);
document.addEventListener(
  "keydown",
  (e) => {
    if (dragRow?.active) {
      if (e.key === "Escape") endRow(true);
      e.preventDefault();
      e.stopImmediatePropagation();
      return;
    }
    const row = e.target.closest(".item");
    if (row && e.shiftKey && ["ArrowDown", "ArrowUp"].includes(e.key)) {
      e.preventDefault();
      e.stopImmediatePropagation();
      const panel = row.parentElement,
        from = [...panel.children].indexOf(row);
      commitMove(panel, from, from + (e.key === "ArrowDown" ? 1 : -1), true);
    }
  },
  true,
);
reset();

if (location.hash === "#screen") $("#demo").scrollIntoView({ behavior: "instant" });
