import { drawLandscape } from "./landscape";
import { $, I, motionPref } from "./dom";
let theme = 0;
const scenes = [
  ["mountain", "山・夕暮れ", 4],
  ["ocean", "海・朝焼け", 1],
  ["city", "街・宵の口", 5],
];

let visibleSky = true,
  animating = !motionPref.matches,
  frame = 0,
  lastTick = 0,
  sceneTime = 0,
  paintOverlay;
function skyLoop(now) {
  frame = 0;
  if (!animating || !visibleSky || document.hidden || !paintOverlay) return;
  if (now - lastTick >= 1000 / 30 - 1) {
    if (lastTick) sceneTime += Math.min(90, now - lastTick) / 1000;
    lastTick = now;
    paintOverlay(sceneTime);
  }
  frame = requestAnimationFrame(skyLoop);
}
function syncSky() {
  cancelAnimationFrame(frame);
  lastTick = 0;

  if (animating && visibleSky && !document.hidden) frame = requestAnimationFrame(skyLoop);
}
new IntersectionObserver(
  ([entry]) => {
    visibleSky = entry.isIntersecting && entry.intersectionRatio > 0.1;
    syncSky();
  },
  { threshold: [0, 0.1] },
).observe($("#panorama"));
document.addEventListener("visibilitychange", syncSky);
motionPref.addEventListener("change", () => {
  animating = !motionPref.matches;
  syncSky();
});
function atmosphere(el, w, h, x, y, rad, horizon, mobile, scene) {
  const air = document.createElement("canvas"),
    d = air.getContext("2d"),
    res = Math.min(1.6, 1850 / w);
  air.width = w * res;
  air.height = h * res;
  air.className = "air";
  d.scale(res, res);
  const tau = Math.PI * 2;
  let seed = 97;
  const rand = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const points = Array.from({ length: scene === 1 ? 160 : 80 }, () => [rand(), rand(), rand(), rand()]);
  const flock = [
    [-0.149, -0.078, 7, 0.17],
    [-0.127, -0.045, 9, -0.2],
    [-0.108, -0.096, 6, -0.22],
    [-0.19, -0.055, 4, 0.1],
    [-0.085, -0.047, 4, 0],
  ];
  const haze = d.createRadialGradient(x, y, 0, x, y, h * 0.32);
  haze.addColorStop(0, "#fff1b6");
  haze.addColorStop(0.47, "#ffbc77a0");
  haze.addColorStop(1, "#f9985000");
  function flight(t) {
    d.lineCap = "round";
    d.strokeStyle = "#31232a";
    for (const [i, [a, b, sz, tilt]] of flock.entries()) {
      const tempo = t * 0.28 + i * 0.16;
      const drift = Math.sin(tempo),
        rise = Math.sin(t * 0.8 + i * 2.4),
        cycle = t * 5.5 + i * 1.32;
      const flap = Math.sin(cycle) * (0.13 + 0.36 * Math.pow(Math.cos(0.87 * t + i * 1.4), 6));
      const span = sz * (mobile ? 0.61 : 1),
        wing = span * (-0.39 + flap);
      d.save();
      d.translate(
        x + a * w + drift * w * 0.035,
        y + b * h + rise * h * 0.009 - 6 * Math.sin(tempo * 1.35),
      );
      d.rotate(tilt * 0.78 + 0.09 * Math.cos(tempo));
      d.lineWidth = mobile ? 1.12 : 1.54;
      d.beginPath();
      d.moveTo(-span, wing);
      d.quadraticCurveTo(-span * 0.45, wing * 0.88 - span * 0.16, 0, 0);
      d.quadraticCurveTo(span * 0.42, wing * 0.88 - span * 0.16, span, wing);
      d.stroke();
      d.restore();
    }
  }
  paintOverlay = (t) => {
    d.clearRect(0, 0, w, h);
    d.globalAlpha = 1;
    if (scene === 2) {
      const scale = Math.max(w / 1400, h / (w <= 690 ? 1020 : 820)),
        dx = w * (mobile ? 0.681 : 0.752) - 1050 * scale,
        dy = h * (mobile ? 0.714 : 0.46) - 270 * scale;
      for (let [u, v, s, q] of points) {
        const twinkle = 0.5 + 0.5 * Math.sin(2 * t + u * 25);
        d.globalAlpha = 0.16 + 0.75 * twinkle;
        d.fillStyle = "#ffcd89";
        d.fillRect(
          dx + (310 + u * 1000) * scale,
          dy + (389 + v * 48 + 2 * twinkle) * scale,
          (3 + 8 * s) * scale,
          scale * 1.25,
        );
        if (q > 0.51) discStar(w * u, h * v * 0.3, s + 0.25);
      }
      d.globalAlpha = 1;
      return;
    }
    function discStar(px, py, sz) {
      d.fillStyle = "#fff8da";
      d.beginPath();
      d.arc(px, py, sz, 0, tau);
      d.fill();
    }
    d.globalAlpha = 0.055 + 0.047 * Math.sin(0.88 * t);
    d.fillStyle = haze;
    d.fillRect(x - h * 0.32, y - h * 0.32, h * 0.64, h * 0.64);
    d.globalAlpha = 0.98;
    flight(t);
    if (scene === 1) {
      for (let [u, v, s, q] of points) {
        let depth = u * u * (h - horizon) * 0.85;
        const amp = rad * 0.93 + depth * 0.65,
          wave = Math.sin(t * (1.6 + s) + q * tau);
        const px = x + (v - 0.5) * amp * 2 + wave * (4 + depth * 0.045);
        d.fillStyle = v > 0.28 && v < 0.72 ? "#fff0b9" : "#ffd8b6";
        d.globalAlpha = (0.15 + 0.68 * Math.pow((wave + 1) / 2, 2)) * (1 - u * 0.57);
        const width = (2 + 20 * s) * (1 + 0.55 * wave);
        d.fillRect(px - width / 2, horizon + 2 + depth + wave * (0.65 + u * 1.7), width, 0.65 + u * 1.1);
      }
    } else {
      for (let [u, v, s, q] of points) {
        let px = w * (0.29 + 0.7 * u),
          py = h * (0.025 + v * 0.25);
        let a = (0.5 + 0.5 * Math.sin(t * (0.76 + q * 1.08) + s * tau)) ** 3;
        d.globalAlpha = a * 0.44;
        d.fillStyle = "#fff2ce";
        d.beginPath();
        d.arc(px, py, 0.34 + q * 0.94, 0, tau);
        d.fill();
      }
    }
    d.globalAlpha = 1;
  };
  sceneTime = 0;
  paintOverlay(0);
  syncSky();
  return air;
}

function drawCity(c, w, h, small = false) {
  const s = small ? w / 1400 : Math.max(w / 1400, h / (w <= 690 ? 1020 : 820));
  const cx = small ? 0.78 : w <= 690 ? 0.681 : 0.752,
    cy = small ? 0.47 : w <= 690 ? 0.714 : 0.46;
  const x = w * cx - s * 1050,
    y = h * cy - s * 270;
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  const Y = -y / s,
    bottom = (h - y) / s,
    right = (w - x) / s,
    left = -x / s,
    pi = Math.PI;
  let n = 7931;
  function rnd() {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
    return n / 4294967296;
  }
  function grad(y1, y2, ...colors) {
    let g = c.createLinearGradient(0, y1, 0, y2);
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
    return g;
  }
  function rect(x, y, w, h, color) {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  }
  function line(x, y, u, v, color, k = 1) {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(u, v);
    c.strokeStyle = color;
    c.lineWidth = k;
    c.stroke();
  }
  function circle(x, y, r, color) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, pi * 2);
    c.fill();
  }
  function shape(color, ...p) {
    c.fillStyle = color;
    c.beginPath();
    for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
    c.closePath();
    c.fill();
  }
  function glow(x, y, r, hex) {
    let g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, hex);
    g.addColorStop(1, hex.slice(0, 7) + "00");
    circle(x, y, r, g);
  }
  function ground(fn, color, grain = 0) {
    c.beginPath();
    c.moveTo(-20, bottom + 10);
    for (let i = -20; i <= 1510; i += 2) c.lineTo(i, fn(i) + rnd() * grain);
    c.lineTo(1510, bottom + 10);
    c.fillStyle = color;
    c.fill();
  }
  function stars(count, alt) {
    for (let i = 0; i < count; i++)
      circle(
        rnd() * 1480,
        Y + rnd() * (alt - Y),
        0.24 + rnd() ** 4 * 1.25,
        i % 5 ? "#fff2d095" : "#b8dcffa6",
      );
  }
  function tree(a, b, height, color, snow = false) {
    let size = height / 120;
    c.save();
    c.translate(a, b);
    c.scale(size, size);
    rect(-2, -92, 4, 95, color);
    for (let j = 0; j < 10; j++) {
      let l = 6 + j * 2,
        v = -120 + j * 10;
      for (let sign of [-1, 1]) {
        let width = sign * l * (0.8 + rnd() * 0.36);
        shape(color, 0, v, width, v + 19, 0, v + 25);
        if (snow)
          shape(
            "#9ec4ef91",
            0,
            v,
            width * 0.95,
            v + 18,
            width * 0.5,
            v + 15,
            width * 0.45,
            v + 17,
            0,
            v + 10,
          );
      }
    }
    c.restore();
  }
  rect(
    left - 2,
    Y - 2,
    right - left + 6,
    bottom - Y + 4,
    grad(Math.max(-80, Y), 355, "#0a1731", "#273766", "#805c86", "#f69d80"),
  );
  stars(255, 255);
  glow(1100, 169, 98, "#ffcf9845");
  c.save();
  c.beginPath();
  c.arc(1100, 169, 26, 0, pi * 2);
  c.clip();
  c.fillStyle = "#fff2c9";
  c.beginPath();
  c.rect(1070, 139, 60, 60);
  c.arc(1089, 159, 26, 0, pi * 2);
  c.fill("evenodd");
  c.restore();
  for (let i = 0; i < 35; i++) {
    const a = rnd() * 1450,
      b = 186 + rnd() * 139;
    c.beginPath();
    c.ellipse(a, b, rnd() * 109 + 13, 0.4 + rnd() * 3, -0.04, 0, pi * 2);
    c.fillStyle = "#ffb89e24";
    c.fill();
  }
  function skyline(base, low, high, colors, scale) {
    for (let a = -1; a < 1450;) {
      let bw = (14 + rnd() * 30) * scale,
        bh = low + rnd() ** 2 * (high - low),
        b = base - bh;
      const color = colors[Math.floor(rnd() * colors.length)];
      rect(a, b, bw, bh + 2, color);
      rect(a, b, bw * 0.25, bh, "#0f112038");
      if (rnd() < 0.45) rect(a + bw * 0.2, b - 5, bw * 0.46, 6, color);
      if (rnd() < 0.29) {
        line(a + bw * 0.5, b, a + bw * 0.5, b - 14, color, 1.4);
        circle(a + bw * 0.5, b - 14, 1, "#ff9a83");
      }
      for (let i = 4; i < bw - 3; i += 6 * scale)
        for (let j = 5; j < bh - 4; j += 8 * scale)
          if (rnd() < 0.48)
            rect(
              a + i,
              b + j,
              scale * (1.8 + rnd() * 2),
              scale * (1.5 + rnd()),
              ["#ffca87e8", "#aacaeeab", "#ffdfad8c", "#98a9d55e"][
                (i * j) % 3 < 1 ? 0 : 1 + Math.floor(rnd() * 3)
              ],
            );
      a += bw + 1;
    }
  }
  skyline(366, 28, 109, ["#645475", "#735974", "#504c70"], 0.79);
  skyline(383, 25, 111, ["#34315a", "#3e385a", "#282b4e"], 1.14);
  const tx = 969;
  glow(tx, 275, 110, "#ffad5a3a");
  for (let sign of [-1, 1]) {
    for (let i = 0; i < 21; i++) {
      const y = 216 + i * 8,
        a = tx + sign * (4 + (i / 21) ** 2 * 40),
        b = tx + sign * (4 + ((i + 1) / 21) ** 2 * 40);
      line(a, y, b, y + 8, "#ffc181", 3);
      line(a, y, tx - (a - tx), y + 8, "#ff9d61", 1.4);
    }
    line(tx, 135, tx + sign * 5, 225, "#ffcc91", 2);
  }
  line(tx, 111, tx, 203, "#ffb577", 2);
  circle(tx, 111, 2.2, "#ff7452");
  glow(tx, 111, 12, "#ff805c98");
  for (let [b, size] of [
    [207, 20],
    [268, 38],
  ]) {
    rect(tx - size / 2, b, size, 11, "#362c42");
    rect(tx - size / 2, b + 2, size, 4, "#fff0b8");
    glow(tx, b, 28, "#ffad593f");
  }
  skyline(387, 19, 57, ["#191e36", "#222338"], 1.37);
  rect(0, 388, 1500, 590, grad(386, 583, "#473e66", "#232c50", "#0f182e"));
  for (let i = 0; i < 3500; i++) {
    let xx = rnd() * 1440,
      dy = rnd() ** 2 * 197;
    rect(
      xx,
      388 + dy,
      2 + rnd() * 18,
      0.55 + rnd(),
      Math.cos(xx * 0.057) + Math.sin(xx * 0.13) > 0.54 && rnd() > 0.48 ? "#ffb5799c" : "#9dbafa26",
    );
  }
  for (let i = 0; i < 120; i++) {
    let yy = rnd() ** 1.6 * 134;
    rect(tx + (rnd() - 0.5) * (18 + yy * 0.38), 388 + yy, rnd() * 12 + 1, 1.5, "#ffbd7290");
  }
  for (const a of [730, 1220]) {
    rect(a - 6, 275, 12, 166, "#151832");
    line(a - 4, 279, a - 4, 431, "#bf846e", 1.5);
    rect(a - 6, 276, 12, 4, "#ffca92");
    for (let side of [-1, 1])
      for (let i = 0; i < 245; i += 8) {
        const cable = (t) => 277 + 119 * (1 - (1 - t / 245) ** 2);
        line(a + side * i, cable(i), a + side * (i + 8), cable(i + 8), "#1a1a34", 2.3);
        line(a + side * i, cable(i), a + side * i, 415, "#272441bf");
        if (i % 16 === 0) circle(a + side * i, cable(i), 1.45, "#ffda9f");
      }
  }
  rect(0, 412, 1500, 10, "#141730");
  for (let i = 3; i < 1450; i += 15) rect(i, 412, 6, 1.8, "#ffcd85");
  ground((a) => 469 + 62 * Math.sin(a / 150 + 1.6), "#101526", 14);
  for (let a = 1190; a < 1440; a += 9) tree(a, 534, 45 + (a - 1190) * rnd(), "#0c1120");
  if (!small && w > 690) {
    let veil = c.createLinearGradient(0, 0, 950, 0);
    veil.addColorStop(0, "#12141a82");
    veil.addColorStop(0.5, "#10131b73");
    veil.addColorStop(1, "#10131b00");
    rect(left - 1, Y - 2, right - left + 2, bottom - Y + 4, veil);
  }
  c.restore();
}
const cardArt = new Map();
export function drawCard(canvas) {
  if (theme < 2) {
    drawLandscape(canvas, theme, scenes[theme][2]);
    return;
  }
  if (!cardArt.has(theme)) {
    const tmp = document.createElement("canvas");
    tmp.width = 1400;
    tmp.height = 600;
    drawCity(tmp.getContext("2d"), 1400, 600, true);
    cardArt.set(theme, tmp);
  }
  const ctx = canvas.getContext("2d");
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(cardArt.get(theme), 0, 0);
}

function panorama() {
  const e = $("#panorama"),
    el = document.createElement("canvas"),
    w = e.clientWidth,
    h = e.clientHeight,
    r = Math.min(2, 2500 / w),
    mobile = w <= 690;
  el.width = w * r;
  el.height = h * r;
  let c = el.getContext("2d");
  c.scale(r, r);
  let n = 2026;
  const rnd = () => (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296;
  let x = w * (mobile ? 0.74 : 0.753),
    y = h * (mobile ? 0.678 : 0.444),
    rad = Math.min(w * 0.059, h * 0.12),
    horizon = y + 0.087 * h;
  function fill(g) {
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  }
  function disc(x, y, a, k) {
    c.beginPath();
    c.arc(x, y, a, 0, 7);
    c.fillStyle = k;
    c.fill();
  }
  function glow(x, y, a, k) {
    let g = c.createRadialGradient(x, y, 0, x, y, a);
    g.addColorStop(0, k);
    g.addColorStop(1, k.slice(0, 7) + "00");
    fill(g);
  }
  if (theme === 2) {
    drawCity(c, w, h);
  } else {
    let g = c.createLinearGradient(0, 0, 0, horizon + 30);
    const palette = theme
      ? ["#193151", "#476b8a", "#ab98a1", "#f99c7b", "#ffdb9b"]
      : ["#101721", "#2b3044", "#765569", "#d98364", "#ffca85"];
    palette.forEach((v, i) => g.addColorStop([0, 0.32, 0.61, 0.86, 1][i], v));
    fill(g);
    glow(x, y, h * 0.67, "#ff957149");
    glow(x, y, h * 0.34, "#ffab5f72");
    glow(x, y, h * 0.22, "#ffbb6bb0");
    for (let i = 0; i < w * 0.25; i++) {
      const a = rnd() * w,
        b = rnd() * y * 0.7;
      c.globalAlpha = rnd() * 0.73 * (1 - b / y);
      disc(a, b, 0.25 + rnd() ** 4 * 1.1, "#fff7dd");
    }
    c.globalAlpha = 1;
    let s = c.createLinearGradient(0, y - rad, 0, y + rad);
    s.addColorStop(0, "#fffad9");
    s.addColorStop(1, "#ffd27f");
    disc(x, y, rad, s);
    for (let i = 0; i < 44; i++) {
      let px = rnd() * w,
        py = y * (0.36 + rnd() * 0.74),
        size = (rnd() ** 2 + 0.1) * w * 0.125;
      c.fillStyle = i % 3 ? "#fbc2a214" : "#cea2aa1a";
      c.beginPath();
      c.ellipse(px, py, size, rnd() * 2.7 + 0.3, -0.056, 0, 7);
      c.fill();
    }
    function pine(a, b, size, color) {
      c.fillStyle = color;
      c.beginPath();
      c.moveTo(a, b - size);
      for (let side of [-1, 1]) {
        c.moveTo(a, b - size);
        for (let i = 0; i < 27; i++) {
          let t = (i + 1) / 27,
            l = size * (0.008 + t * 0.145) * (0.4 + rnd() * 0.65),
            yy = b - size + t * size;
          c.lineTo(a + side * l, yy);
          c.lineTo(a + side * l * 0.48, yy - l * 0.25);
          c.lineTo(a + side * l * 0.58, yy - l * 0.04);
          c.lineTo(a + side * l * 0.34, yy - l * 0.48);
        }
        c.lineTo(a, b + size * 0.14);
        c.lineTo(a, b - size);
      }
      c.fill();
    }
    function ridge(points, col, end, trees = 0) {
      const step = w / (points.length - 1),
        line = [],
        off = rnd() * 10,
        scale = mobile ? 0.59 : 1;
      function mid(a, b, ya, yb, d) {
        if (b - a <= 1) {
          line[a] = ya;
          return;
        }
        let m = (a + b) >> 1,
          ym = (ya + yb) / 2 + (rnd() - 0.5) * d;
        mid(a, m, ya, ym, d * 0.62);
        mid(m, b, ym, yb, d * 0.62);
      }
      for (let i = 0; i < points.length - 1; i++)
        mid(
          Math.round(step * i),
          Math.round(step * (i + 1)),
          y + points[i] * h * scale,
          y + points[i + 1] * h * scale,
          scale * h * 0.057,
        );
      let grad = c.createLinearGradient(0, y, 0, h);
      grad.addColorStop(0, col);
      grad.addColorStop(0.77, end);
      c.beginPath();
      c.moveTo(0, h);
      for (let i = 0; i < w; i++) c.lineTo(i, line[i]);
      c.lineTo(w, h);
      c.fillStyle = grad;
      c.fill();
      if (trees) {
        for (let i = 0; i < w; i += Math.max(1, (trees * 0.115 * rnd()) | 0))
          pine(
            i,
            line[i] + 3,
            trees * (0.19 + rnd() ** 2) * scale * (0.7 + 0.24 * Math.cos(i * 0.043 + off)),
            grad,
          );
      }
    }
    if (theme === 0) {
      ridge(
        [
          0.06, -0.1, 0.01, 0.12, 0.02, -0.08, -0.03, -0.144, -0.04, 0.04, -0.027, 0.063, 0.091, 0.015,
          0.04, -0.085, -0.17,
        ],
        "#875158",
        "#ef9e6e",
      );
      ridge(
        [
          0.06, 0.03, -0.17, 0.02, -0.106, -0.01, -0.09, 0.038, 0.088, 0.01, 0.118, 0.167, 0.11, 0.088,
          -0.01, -0.052, -0.02,
        ],
        "#714455",
        "#c48170",
      );
      ridge(
        [
          0.06, 0.12, 0.05, 0.01, 0.1, 0.17, 0.06, 0.015, 0.104, 0.138, 0.19, 0.136, 0.22, 0.145, 0.134,
          0.04, -0.038,
        ],
        "#503349",
        "#a7655c",
        7,
      );
      ridge(
        [
          -0.12, 0.01, 0.16, 0.02, 0.15, 0.12, 0.04, 0.09, 0.156, 0.22, 0.26, 0.296, 0.25, 0.204, 0.12,
          0.082, 0.04,
        ],
        "#31293d",
        "#784953",
        17,
      );
      ridge(
        [
          0.22, 0.17, 0.26, 0.13, 0.08, 0.17, 0.16, 0.186, 0.214, 0.295, 0.36, 0.338, 0.305, 0.286,
          0.215, 0.14, 0.119,
        ],
        "#201e2c",
        "#3c2b3a",
        36,
      );
      ridge(
        [
          0.04, 0.17, 0.03, 0.11, 0.19, 0.214, 0.26, 0.249, 0.288, 0.356, 0.43, 0.46, 0.4, 0.37, 0.32,
          0.253, 0.165,
        ],
        "#101720",
        "#1b1923",
        65,
      );
      ridge(
        [
          0.17, 0.24, 0.27, 0.14, 0.28, 0.35, 0.315, 0.414, 0.398, 0.48, 0.51, 0.58, 0.492, 0.417, 0.36,
          0.312, 0.24,
        ],
        "#0e141c",
        "#10151c",
        94,
      );
      for (let i = 0; i < 16; i++)
        pine(
          w * (1 - rnd() * 0.107),
          h * 0.94,
          h * (0.26 + rnd() * 0.48) * (mobile ? 0.5 : 1),
          "#0e141d",
        );
    } else {
      ridge(
        [0.14, 0.03, -0.07, 0.12, 0.13, 0.06, 0.2, 0.24, 0.14, 0.065, 0.02],
        "#655373",
        "#7a6987",
        4,
      );
      let sea = c.createLinearGradient(0, horizon, 0, h);
      sea.addColorStop(0, "#967489");
      sea.addColorStop(0.42, "#3e536e");
      sea.addColorStop(1, "#0c1d30");
      c.fillStyle = sea;
      c.fillRect(0, horizon, w, h);
      for (let i = 0; i < w * 3; i++) {
        let yy = rnd() ** 1.4 * (h - horizon),
          xx = rnd() * w;
        c.fillStyle =
          Math.abs(xx - x) < (rad + yy * 0.5) * rnd() ? "#ffce8bd9" : i % 2 ? "#e7beb12c" : "#15223452";
        c.fillRect(xx, horizon + yy, 2 + rnd() * 24, 0.4 + yy * 0.005);
      }
    }
  }
  const overlay = atmosphere(el, w, h, x, y, rad, horizon, mobile, theme);
  const old = [...e.children];
  e.append(el, overlay);
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      el.classList.add("show");
      overlay.classList.add("show");
      for (const node of old) if (node.classList.contains("air")) node.classList.remove("show");
    }),
  );
  old.forEach((node) => setTimeout(() => node.remove(), 820));
  $("#label").innerHTML = I(scenes[theme][0]) + scenes[theme][1];
  $('[data-a="theme"]').innerHTML = I(scenes[theme][0]);
}
panorama();
let rez;
window.addEventListener("resize", () => {
  clearTimeout(rez);
  rez = setTimeout(panorama, 180);
});
drawCard($(".end canvas"));

export function themeSwitch(n) {
  theme = (theme + n + scenes.length) % scenes.length;
  panorama();
  if ($(".sky")) drawCard($(".sky"));
  drawCard($(".end canvas"));
}
