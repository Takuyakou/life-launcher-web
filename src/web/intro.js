import { $, $$, motionPref } from "./dom";
import { fmt } from "./timer";
const sample = $(".sampletime");
let timer;
function runSample() {
  clearInterval(timer);
  let time = 300;
  sample.querySelector("span").innerText = "Ⅱ　一時停止";
  timer = setInterval(() => {
    sample.querySelector("strong").innerText = fmt(--time);
    if (time === 0) clearInterval(timer);
  }, 500);
}
function stopSample() {
  clearInterval(timer);
  sample.querySelector("span").innerText = "▶　5分で始める";
  sample.querySelector("strong").innerText = "05:00";
}
let sampleArticle = sample.closest("article");
sampleArticle.onmouseenter = sampleArticle.onfocus = runSample;
sampleArticle.onmouseleave = sampleArticle.onblur = stopSample;
for (const item of $$("details")) {
  const summary = item.querySelector("summary"),
    answer = item.querySelector("p");
  let anim = null;
  summary.addEventListener("click", (event) => {
    event.preventDefault();
    const open = !item.open || item.classList.contains("closing");
    const from = item.open ? answer.getBoundingClientRect().height : 0;
    const opacity = item.open ? getComputedStyle(answer).opacity : 0;
    anim?.cancel();
    item.classList.toggle("closing", !open);
    item.open = true;
    const to = open ? answer.scrollHeight : 0;
    function settle() {
      item.open = open;
      item.classList.remove("closing");
      anim = null;
    }
    if (motionPref.matches) {
      settle();
      return;
    }
    anim = answer.animate(
      [
        { height: from + "px", opacity },
        { height: to + "px", opacity: open ? 1 : 0 },
      ],
      { duration: open ? 290 : 235, easing: "cubic-bezier(.23,1,.32,1)" },
    );
    anim.onfinish = settle;
  });
}

document.addEventListener("click", (e) => {
  const card = e.target.closest("article");
  if (card) {
    card.classList.toggle("on");
    if (card === sampleArticle && matchMedia("(hover:none)").matches) {
      if (card.classList.contains("on")) runSample();
      else stopSample();
    }
  }
});
