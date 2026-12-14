import icons from "./icons.json";
export const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)],
  I = (k) => icons[k] || "",
  esc = (s) =>
    String(s)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
$$("[data-i]").forEach((e) => (e.outerHTML = I(e.dataset.i)));

export const motionPref = matchMedia("(prefers-reduced-motion: reduce)");
