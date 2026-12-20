// The Daily Fold in a browser: the app's own puzzle of the day (days.js, exported by Godot:
// `--dailyjs`), the app's fold rules (scripts/fold/fold_gen.gd, ported below), its look and gesture
// (hold a notch, slide to scrub, let go to fold). ?d=YYYY-MM-DD plays that day, ?s=N shows a
// friend's fold count to beat. A finished day gives the app's spoiler-free result text
// (scripts/fold/daily_result.gd) and an install card. Streaks stay in this browser (localStorage).
"use strict";

const STORE = "https://play.google.com/store/apps/details?id=com.relevantwine.inkyfolds&utm_source=player_share&utm_campaign=daily_web";
const H = 100;           // a fold >= H is the horizontal line above row f - H (FoldGen.H)
const UNDO = -1;         // an undo in the fold log (DailyResult.UNDO)
const FR = (navigator.language || "en").toLowerCase().startsWith("fr");
// Is the app on Google Play yet? build_daily.py --released says so (days.js); until then the install
// card says "coming soon" and points to the studio site instead of a listing that doesn't exist.
const RELEASED = window.INKY_RELEASED === true;

const TEXT = {
  howto: ["Hold a notch on a ruler to preview a fold. Let go to fold.", "Maintenez un cran d’une règle pour voir le pli. Relâchez pour plier."],
  undo: ["UNDO", "ANNULER"], restart: ["RESTART", "RECOMMENCER"], made: ["you made", "vous avez créé"],
  share: ["SHARE", "PARTAGER"], copy: ["COPY", "COPIER"],
  install_title: ["A new creature every day", "Une nouvelle créature chaque jour"],
  install_text: ["Fold along a trail through nine places, collect every creature you make, and keep your streak, in the app.",
                 "Pliez le long d’un sentier à travers neuf lieux, collectionnez chaque créature et gardez votre série, dans l’appli."],
  install: ["GET IT ON GOOGLE PLAY", "DISPONIBLE SUR GOOGLE PLAY"],
  soon: ["COMING SOON TO GOOGLE PLAY", "BIENTÔT SUR GOOGLE PLAY"],
  daily: ["Daily Fold #{n} · {date}", "Pli du jour n°{n} · {date}"],
  folds: ["FOLDS {f}  /  PAR {p}", "PLIS {f}  /  PAR {p}"],
  nothing: ["Nothing to copy across that line", "Rien à copier de l’autre côté"],
  spill: ["That would spill outside the creature", "Ça déborderait de la créature"],
  friend: ["A friend made it in {s} folds. Can you?", "Un ami l’a créée en {s} plis. Et vous ?"],
  beat: ["You beat your friend's {s}!", "Vous battez les {s} plis de votre ami !"],
  tie: ["Same as your friend: {s}.", "Comme votre ami : {s}."],
  behind: ["Your friend did it in {s}. Try again?", "Votre ami l’a fait en {s}. Encore ?"],
  streak: ["{n} days in a row", "{n} jours d’affilée"],
  copied: ["Copied: paste it in a chat.", "Copié : collez-le dans une discussion."],
  nocopy: ["Couldn’t copy here.", "Impossible de copier ici."],
};
const t = (k, vars = {}) => TEXT[k][FR ? 1 : 0].replace(/\{(\w+)\}/g, (_, v) => vars[v]);

// ── Rules (scripts/fold/fold_gen.gd) ─────────────────────────────────
const Rules = {
  mirror(p, i, f) {
    const x = i % p.w, y = Math.floor(i / p.w);
    if (f < H) { const mx = 2 * f - 1 - x; return mx >= 0 && mx < p.w ? y * p.w + mx : -1; }
    const my = 2 * (f - H) - 1 - y; return my >= 0 && my < p.h ? my * p.w + x : -1;
  },
  // What a fold would paint: [[cell, colour], ...]. Punched holes never take paint.
  added(p, st, f) {
    const out = [];
    for (let i = 0; i < p.n; i++) {
      if (st[i] || p.holes[i]) continue;
      const j = Rules.mirror(p, i, f);
      if (j >= 0 && st[j]) out.push([i, st[j]]);
    }
    return out;
  },
  spills(p, add) { return add.filter(([i, c]) => p.target[i] !== c).map(a => a[0]); },
  apply(st, add) { const o = st.slice(); for (const [i, c] of add) o[i] = c; return o; },
  folds(p) { const f = []; for (let c = 1; c < p.w; c++) f.push(c); for (let r = 1; r < p.h; r++) f.push(H + r); return f; },
};

const hex = s => { const a = new Uint8Array(s.length / 2); for (let i = 0; i < a.length; i++) a[i] = parseInt(s.substr(i * 2, 2), 16); return a; };

function puzzle(date) {
  const d = window.INKY_DAYS[date];
  const n = d.w * d.h;
  return { date, number: d.n, w: d.w, h: d.h, n, start: hex(d.start), target: hex(d.target),
    holes: d.holes ? hex(d.holes) : new Uint8Array(n), colors: d.colors.map(c => "#" + c), par: d.par,
    name: d.name, voice: d.voice[FR ? "fr" : "en"], solution: d.solution, mark: d.mark || "" };
}

// ── The day ──────────────────────────────────────────────────────────
const params = new URLSearchParams(location.search);
const todayUTC = new Date().toISOString().slice(0, 10);
const dates = Object.keys(window.INKY_DAYS).sort();
let date = params.get("d");
if (!window.INKY_DAYS[date]) date = window.INKY_DAYS[todayUTC] ? todayUTC : dates[dates.length - 1];
const friend = parseInt(params.get("s") || "0", 10);
const P = puzzle(date);

let st = P.start.slice(), history = [], log = [], folds = 0, won = false;
let hold = -1, holdAdd = [], holdSpill = [], pressing = false;
let pop = new Float32Array(P.n).fill(-10), flash = [], flashAt = -10, now = 0;

// ── Layout ───────────────────────────────────────────────────────────
const canvas = document.getElementById("paper");
const ctx = canvas.getContext("2d");
let W = 0, RUL = 0, cs = 0, ox = 0, oy = 0;
function layout() {
  const css = canvas.clientWidth || 528;
  RUL = Math.round(css * 0.085);
  cs = Math.floor((css - RUL - 24) / P.w);
  const hgt = RUL + 16 + cs * P.h + 14;
  const dpr = window.devicePixelRatio || 1;
  canvas.style.height = hgt + "px";
  canvas.width = Math.round(css * dpr); canvas.height = Math.round(hgt * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  W = css; ox = RUL + 12 + (css - RUL - 24 - cs * P.w) / 2; oy = RUL + 12;
}
const linePos = f => (f < H ? f : f - H);
function notchPos(f) {
  return f < H ? [ox + linePos(f) * cs, oy - RUL / 2 - 4] : [ox - RUL / 2 - 4, oy + linePos(f) * cs];
}
// The fold whose notch is under (x, y), or -1: each notch owns a cell-wide slice of its ruler.
function notchAt(x, y) {
  if (y >= oy - RUL - 14 && y <= oy + 6 && x > ox + cs * 0.3 && x < ox + P.w * cs - cs * 0.3)
    return Math.min(P.w - 1, Math.max(1, Math.round((x - ox) / cs)));
  if (x >= ox - RUL - 14 && x <= ox + 6 && y > oy + cs * 0.3 && y < oy + P.h * cs - cs * 0.3)
    return H + Math.min(P.h - 1, Math.max(1, Math.round((y - oy) / cs)));
  return -1;
}

// ── Drawing ──────────────────────────────────────────────────────────
function rbox(x, y, w, h, r, col) {
  ctx.fillStyle = col; ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h);
  ctx.fill();
}
const mix = (a, b, k) => {   // a toward b, k in 0..1
  const pa = [1, 3, 5].map(i => parseInt(a.substr(i, 2), 16)), pb = [1, 3, 5].map(i => parseInt(b.substr(i, 2), 16));
  return "rgb(" + pa.map((v, i) => Math.round(v + (pb[i] - v) * k)).join(",") + ")";
};
function draw() {
  ctx.clearRect(0, 0, W, canvas.height);
  // Rulers and their notches.
  rbox(ox, oy - RUL - 8, cs * P.w, RUL - 6, 12, "#efe4cf");
  rbox(ox - RUL - 8, oy, RUL - 6, cs * P.h, 12, "#efe4cf");
  for (const f of Rules.folds(P)) {
    const [cx, cy] = notchPos(f);
    let col = "rgba(43,42,51,0.45)", s = Math.max(7, cs * 0.2);
    if (f === hold) { col = holdSpill.length || !holdAdd.length ? "#e8505b" : "#ff6b57"; s *= 1.4; }
    ctx.fillStyle = col; ctx.beginPath();
    if (f < H) { ctx.moveTo(cx - s, cy - s * 0.6); ctx.lineTo(cx + s, cy - s * 0.6); ctx.lineTo(cx, cy + s * 0.9); }
    else { ctx.moveTo(cx - s * 0.6, cy - s); ctx.lineTo(cx - s * 0.6, cy + s); ctx.lineTo(cx + s * 0.9, cy); }
    ctx.fill();
  }
  // The paper, with a hard shadow.
  rbox(ox - 8, oy - 8 + 7, cs * P.w + 16, cs * P.h + 16, 14, "#e0d3bb");
  rbox(ox - 8, oy - 8, cs * P.w + 16, cs * P.h + 16, 14, won ? "#ffc23d" : "#ffffff");
  if (won) rbox(ox - 2, oy - 2, cs * P.w + 4, cs * P.h + 4, 10, "#ffffff");
  ctx.strokeStyle = "rgba(43,42,51,0.06)"; ctx.lineWidth = 1.5;
  for (let x = 1; x < P.w && !won; x++) { ctx.beginPath(); ctx.moveTo(ox + x * cs, oy); ctx.lineTo(ox + x * cs, oy + P.h * cs); ctx.stroke(); }
  for (let y = 1; y < P.h && !won; y++) { ctx.beginPath(); ctx.moveTo(ox, oy + y * cs); ctx.lineTo(ox + P.w * cs, oy + y * cs); ctx.stroke(); }
  const gap = cs * 0.06, rad = cs * 0.16;
  for (let i = 0; i < P.n; i++) {
    const x = ox + (i % P.w) * cs, y = oy + Math.floor(i / P.w) * cs;
    if (P.holes[i]) {
      ctx.fillStyle = "#e3d4ba"; ctx.beginPath(); ctx.arc(x + cs / 2, y + cs / 2, cs * 0.3, 0, 7); ctx.fill();
      ctx.fillStyle = "#efe4cf"; ctx.beginPath(); ctx.arc(x + cs / 2, y + cs / 2 + cs * 0.04, cs * 0.26, 0, 7); ctx.fill();
      continue;
    }
    const age = now - pop[i];
    if (st[i] && age >= 0) {
      const k = age < 0.25 ? 1 + 0.25 * Math.sin(age / 0.25 * Math.PI) : 1;
      const s = (cs - 2 * gap) * k, cx = x + cs / 2, cy = y + cs / 2;
      rbox(cx - s / 2, cy - s / 2, s, s, rad, P.colors[st[i]]);
      rbox(cx - s / 2 + s * 0.18, cy - s / 2 + s * 0.14, s * 0.38, s * 0.16, rad / 2, "rgba(255,255,255,0.28)");
    } else if (P.target[i]) {
      const c = P.colors[P.target[i]];
      rbox(x + gap, y + gap, cs - 2 * gap, cs - 2 * gap, rad, mix("#ffffff", c, 0.42));
      rbox(x + gap + 3, y + gap + 3, cs - 2 * gap - 6, cs - 2 * gap - 6, rad * 0.8, mix("#ffffff", c, 0.2));
    }
  }
  // The held fold's preview: its dashed line, the paint it would print (or the spill).
  if (hold >= 0) {
    const bad = holdSpill.length || !holdAdd.length;
    ctx.strokeStyle = bad ? "#e8505b" : "#ff6b57"; ctx.lineWidth = 4; ctx.setLineDash([12, 10]); ctx.beginPath();
    if (hold < H) { ctx.moveTo(ox + linePos(hold) * cs, oy - 8); ctx.lineTo(ox + linePos(hold) * cs, oy + P.h * cs + 8); }
    else { ctx.moveTo(ox - 8, oy + linePos(hold) * cs); ctx.lineTo(ox + P.w * cs + 8, oy + linePos(hold) * cs); }
    ctx.stroke(); ctx.setLineDash([]);
    const spill = new Set(holdSpill);
    for (const [i, c] of holdAdd) {
      const x = ox + (i % P.w) * cs + cs * 0.14, y = oy + Math.floor(i / P.w) * cs + cs * 0.14, s = cs * 0.72;
      if (spill.has(i)) { ctx.globalAlpha = 0.55; rbox(x, y, s, s, rad, "#e8505b"); ctx.globalAlpha = 1; }
      else {
        ctx.globalAlpha = 0.6 + 0.2 * Math.sin(now * 10); rbox(x, y, s, s, rad, P.colors[c]); ctx.globalAlpha = 1;
        ctx.strokeStyle = "rgba(255,255,255,0.9)"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x + s / 2, y + s / 2, cs * 0.12, 0, 7); ctx.stroke();
      }
    }
  }
  // A refused fold: the spill cells flash red.
  if (now - flashAt < 0.8 && Math.floor((now - flashAt) * 8) % 2 === 0) {
    for (const i of flash) {
      ctx.globalAlpha = 0.6;
      rbox(ox + (i % P.w) * cs + cs * 0.1, oy + Math.floor(i / P.w) * cs + cs * 0.1, cs * 0.8, cs * 0.8, rad, "#e8505b");
      ctx.globalAlpha = 1;
    }
  }
}

let raf = 0, t0 = performance.now();
function tick() {
  now = (performance.now() - t0) / 1000;
  draw();
  const busy = hold >= 0 || now - flashAt < 0.8 || pop.some(p => now - p < 0.3);
  raf = busy ? requestAnimationFrame(tick) : 0;
}
const redraw = () => { if (!raf) raf = requestAnimationFrame(tick); };

// ── Playing ──────────────────────────────────────────────────────────
const $ = id => document.getElementById(id);
function say(s) { $("toast").textContent = s; }
function updateCount() {
  $("count").textContent = t("folds", { f: folds, p: P.par });
  $("count").classList.toggle("over", folds > P.par);
  $("undo").disabled = history.length === 0 || won;
}
function setHold(f) {
  if (f === hold) return;
  hold = f;
  if (f >= 0) { holdAdd = Rules.added(P, st, f); holdSpill = Rules.spills(P, holdAdd); }
  redraw();
}
function tryFold(f) {
  if (won) return;
  const add = Rules.added(P, st, f);
  if (!add.length) { say(t("nothing")); return; }
  const sp = Rules.spills(P, add);
  if (sp.length) { flash = sp; flashAt = now; say(t("spill")); redraw(); return; }
  history.push(st); st = Rules.apply(st, add); folds += 1; log.push(f);
  const line = linePos(f);
  for (const [i] of add) {
    const pos = f < H ? i % P.w : Math.floor(i / P.w);
    pop[i] = now + Math.abs(pos + 0.5 - line) * 0.035;
  }
  say("+" + add.length);
  updateCount(); redraw();
  if (st.every((v, i) => v === P.target[i])) setTimeout(win, 450);
}
function undo() {
  if (!history.length || won) return;
  st = history.pop(); log.push(UNDO); pop.fill(-10); updateCount(); redraw();
}
function restart() {
  if (won) return;
  st = P.start.slice(); history = []; log = []; folds = 0; pop.fill(-10); say(t("howto")); updateCount(); redraw();
}

// ── The result: the app's text (scripts/fold/daily_result.gd) ────────
const stars = () => (folds <= P.par ? 3 : folds <= P.par + 2 ? 2 : 1);
function streak() {
  const done = JSON.parse(localStorage.getItem("inky-daily") || "{}");
  let d = new Date(todayUTC + "T00:00:00Z");
  if (!done[todayUTC]) d.setUTCDate(d.getUTCDate() - 1);
  let n = 0;
  while (done[d.toISOString().slice(0, 10)] && n < 3650) { n++; d.setUTCDate(d.getUTCDate() - 1); }
  return n;
}
function resultText() {
  const moves = log.map(f => (f === UNDO ? "↩" : f < H ? "↔" : "↕")).join(" ");
  let s = "Inky Folds #" + P.number + (P.mark ? " " + P.mark : "") + " · " + folds + "/" + P.par + " " + "⭐".repeat(stars()) + "\n" + moves;
  const k = streak();
  if (k >= 2) s += "\n🔥 " + t("streak", { n: k });
  return s;
}
function shareLink() {
  return location.origin + location.pathname + "?d=" + P.date + "&s=" + folds;
}
function win() {
  won = true;
  const done = JSON.parse(localStorage.getItem("inky-daily") || "{}");
  if (!done[P.date] || folds < done[P.date]) done[P.date] = folds;
  localStorage.setItem("inky-daily", JSON.stringify(done));
  $("play-buttons").hidden = true;
  say("");
  $("name").textContent = P.name + "!";
  $("voice").textContent = P.voice;
  $("stars").textContent = "⭐".repeat(stars()) + "☆".repeat(3 - stars());
  if (friend > 0) {
    $("vs").hidden = false;
    $("vs").textContent = folds < friend ? t("beat", { s: friend }) : folds === friend ? t("tie", { s: friend }) : t("behind", { s: friend });
  }
  $("result").textContent = resultText();
  $("won").hidden = false;
  updateCount(); redraw();
  $("won").scrollIntoView({ behavior: "smooth", block: "start" });
}
async function share() {
  const text = resultText() + "\n" + shareLink();
  if (navigator.share) {
    try { await navigator.share({ text }); return; } catch (e) { if (e && e.name === "AbortError") return; }
  }
  copy();
}
async function copy() {
  const text = resultText() + "\n" + shareLink();
  try { await navigator.clipboard.writeText(text); $("note").textContent = t("copied"); }
  catch (e) { $("note").textContent = t("nocopy"); }
}

// ── Input: hold a notch, slide along the ruler to scrub, let go on it to fold ──
function point(e) { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
canvas.addEventListener("pointerdown", e => {
  if (won) return;
  const [x, y] = point(e);
  const f = notchAt(x, y);
  if (f < 0) return;
  pressing = true; canvas.setPointerCapture(e.pointerId); setHold(f); e.preventDefault();
});
canvas.addEventListener("pointermove", e => { if (pressing) { const [x, y] = point(e); setHold(notchAt(x, y)); } });
canvas.addEventListener("pointerup", e => {
  if (!pressing) return;
  pressing = false;
  const [x, y] = point(e);
  const f = notchAt(x, y), held = hold;
  setHold(-1);
  if (f >= 0 && f === held) tryFold(f);
});
canvas.addEventListener("pointercancel", () => { pressing = false; setHold(-1); });

// ── Start ────────────────────────────────────────────────────────────
for (const el of document.querySelectorAll("[data-i18n]")) el.textContent = t(el.dataset.i18n);
document.documentElement.lang = FR ? "fr" : "en";
const when = new Date(P.date + "T12:00:00Z").toLocaleDateString(FR ? "fr-FR" : "en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
$("sub").textContent = t("daily", { n: P.number, date: when });
if (friend > 0) { $("friend").hidden = false; $("friend").textContent = t("friend", { s: friend }); }
$("store").href = RELEASED ? STORE : "https://relevantgames.fr";
if (!RELEASED) $("store").textContent = t("soon");
$("undo").onclick = undo; $("restart").onclick = restart; $("share").onclick = share; $("copy").onclick = copy;
window.addEventListener("resize", () => { layout(); redraw(); });
layout(); updateCount(); redraw();
if (document.fonts) document.fonts.ready.then(() => { layout(); redraw(); });

// For the browser test (tools/marketing/test_daily.py): the rules, the day, and where its notches are.
window.inky = {
  Rules, P, puzzle, notch: f => { const r = canvas.getBoundingClientRect(); const [x, y] = notchPos(f); return [r.left + x, r.top + y]; },
  state: () => ({ st: Array.from(st), folds, log: log.slice(), won, result: won ? resultText() : "" }),
};
