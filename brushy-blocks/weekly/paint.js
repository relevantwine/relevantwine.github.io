"use strict";
// Brushy Blocks in a browser: one shared picture, painted with the game's own rules
// (scripts/paint/paint_board.gd, ported below; test.html replays games recorded in Godot and
// must get the same boards). Built by tools/marketing/build_paint.py.

// ── Words (English is the key; French for a browser set to French) ─────────────────────────────
const french = (navigator.language || "").toLowerCase().startsWith("fr");
const FR = {
  "Paint the hidden picture": "Peignez l’image cachée",
  "Fill a row or a column: it clears and paints its squares.": "Remplissez une ligne ou une colonne : elle se vide et peint ses cases.",
  "Mystery picture · {size}×{size}": "Image mystère · {size}×{size}",
  "A friend painted it in {moves} moves. Your turn!": "Un ami l’a peinte en {moves} coups. À vous !",
  "{pct}% painted": "{pct} % peinte",
  "{moves} moves": "{moves} coups",
  "1 move": "1 coup",
  "A dot: there’s still picture to paint under that block.": "Un point : il reste de l’image à peindre sous ce bloc.",
  "Stamp ready: the next piece paints through blocks.": "Tampon prêt : la pièce suivante peint à travers les blocs.",
  "Stamp {charge}/{needed}: clear two lines to charge it.": "Tampon {charge}/{needed} : deux lignes le chargent.",
  "Final stretch: one line charges the stamp, lines splash paint.": "Fin proche : une ligne charge le tampon, les lignes éclaboussent.",
  "That piece doesn’t fit there.": "Cette pièce ne rentre pas ici.",
  "Out of moves": "Plus de coups",
  "No piece fits anymore.": "Aucune pièce ne rentre.",
  "Clear the blocks, keep the paint": "Vider les blocs, garder la peinture",
  "Start over": "Recommencer",
  "{name}!": "{name} !",
  "Painted in {moves} moves.": "Peinte en {moves} coups.",
  "You beat your friend: {moves} moves to {sent}!": "Vous battez votre ami : {moves} coups contre {sent} !",
  "Same as your friend: {moves} moves!": "Comme votre ami : {moves} coups !",
  "Your friend did it in {sent}. Try again?": "Votre ami l’a fait en {sent}. Encore ?",
  "Challenge a friend": "Défier un ami",
  "Copy link": "Copier le lien",
  "Link copied.": "Lien copié.",
  "Copy the link from your address bar.": "Copiez le lien depuis la barre d’adresse.",
  "I painted {name} in {moves} moves. Can you do better?": "J’ai peint {name} en {moves} coups. Ferez-vous mieux ?",
  "Paint again": "Repeindre",
  "Paint another picture": "Peindre une autre image",
  "225 pictures are waiting in the app.": "225 images vous attendent dans l’appli.",
  "You’ve painted {done} of the first {count} pictures. {more} more are waiting in the app.": "Vous avez peint {done} des {count} premières images. {more} autres vous attendent dans l’appli.",
  "Every line you clear paints a picture: a new one each level, a Daily Print every day, and no timer.": "Chaque ligne complétée peint une image : une nouvelle à chaque niveau, une Estampe chaque jour, et pas de chrono.",
  "Get it on Google Play": "Disponible sur Google Play",
  "Get Brushy Blocks on Google Play": "Brushy Blocks sur Google Play",
  "Piece {number}": "Pièce {number}",
  "Row {row}, column {column}": "Ligne {row}, colonne {column}",
  // Picture of the week (the weekly page)
  "Picture of the week": "Image de la semaine",
  "Same pieces for everyone, in the same order. Fewest moves wins.": "Mêmes pièces pour tout le monde, dans le même ordre. Le moins de coups gagne.",
  "{dates} · the same pieces for everyone": "{dates} · les mêmes pièces pour tous",
  "A friend painted it in {moves} moves with these pieces. Your turn!": "Un ami l’a peinte en {moves} coups avec ces pièces. À vous !",
  "Your best this week: {moves} moves.": "Votre record de la semaine : {moves} coups.",
  "New best this week!": "Nouveau record de la semaine !",
  "I painted the Picture of the week, {name}, in {moves} moves. Same pieces for everyone: can you beat me?": "J’ai peint l’Image de la semaine, {name}, en {moves} coups. Mêmes pièces pour tout le monde : ferez-vous mieux ?",
  "A new Picture of the week every Monday, 225 more pictures and a Daily Print in the app.": "Une nouvelle Image de la semaine chaque lundi, 225 autres images et une Estampe du jour dans l’appli.",
  "Play again for fewer moves": "Rejouer en moins de coups",
  // The secret picture page (tools/marketing/secret/)
  "Drag a piece onto the grid. A full line paints what’s hidden there.": "Glissez une pièce sur la grille. Une ligne pleine peint ce qu’elle cache.",
  "Drag the first piece onto the gold squares.": "Glissez la première pièce sur les cases dorées.",
  "A friend hid a picture for you": "Un ami a caché une image pour vous",
  "What is it?": "Qu’est-ce que c’est ?",
  "Ta-da!": "Et voilà !",
  "Revealed in {moves} moves.": "Révélée en {moves} coups.",
  "Hide a picture for a friend": "Cachez une image pour un ami",
  "Hide one for a friend": "Cachez-en une pour un ami",
  "Your turn: hide one back": "À vous : cachez-en une aussi",
  "Hide your own picture for a friend": "Cachez votre propre image pour un ami",
  "Draw something tiny. Your friend plays to reveal it.": "Dessinez une petite image. Votre ami joue pour la révéler.",
  "Start from a picture, or draw your own": "Partez d’une image ou dessinez la vôtre",
  "Undo": "Annuler", "Fill": "Remplir", "Clear": "Effacer",
  "A secret note, shown once it’s painted (optional)": "Un mot secret, montré une fois l’image peinte (facultatif)",
  "Merry Christmas!": "Joyeux Noël !", "Happy New Year!": "Bonne année !", "Happy birthday!": "Joyeux anniversaire !",
  "I love you": "Je t’aime", "Thank you!": "Merci !", "Guess who?": "Devine qui c’est ?",
  "Send to a friend": "Envoyer à un ami", "See what your friend sees": "Voir ce que votre ami verra",
  "I hid a picture for you. Clear the lines to see what it is:": "J’ai caché une image pour toi. Complète les lignes pour la découvrir :",
  "Use at least two colours, or there’s nothing to find.": "Utilisez au moins deux couleurs, sinon il n’y a rien à trouver.",
  "The note can’t hold a link.": "Le mot ne peut pas contenir de lien.",
  "This link doesn’t hold a picture. Hide one of your own!": "Ce lien ne contient pas d’image. Cachez la vôtre !",
};
function t(text, values = {}) {
  let out = french && FR[text] ? FR[text] : text;
  for (const [key, value] of Object.entries(values)) out = out.replaceAll(`{${key}}`, value);
  return out;
}

// ── Rules (paint_board.gd) ─────────────────────────────────────────────────────────────────────
const SHAPES = [
  [[0, 0]], [[0, 0], [1, 0]], [[0, 0], [0, 1]], [[0, 0], [1, 0], [2, 0]], [[0, 0], [0, 1], [0, 2]],
  [[0, 0], [1, 0], [2, 0], [3, 0]], [[0, 0], [0, 1], [0, 2], [0, 3]],
  [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]], [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4]],
  [[0, 0], [1, 0], [0, 1], [1, 1]],
  [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [0, 2], [1, 2], [2, 2]],
  [[0, 0], [1, 0], [0, 1]], [[0, 0], [1, 0], [1, 1]], [[0, 0], [0, 1], [1, 1]], [[1, 0], [0, 1], [1, 1]],
  [[0, 0], [0, 1], [0, 2], [1, 2]], [[0, 0], [1, 0], [2, 0], [0, 1]], [[0, 0], [1, 0], [1, 1], [1, 2]],
  [[2, 0], [0, 1], [1, 1], [2, 1]], [[0, 0], [1, 0], [2, 0], [1, 1]], [[1, 0], [0, 1], [1, 1], [2, 1]],
  [[0, 0], [1, 0], [1, 1], [2, 1]], [[1, 0], [2, 0], [0, 1], [1, 1]],
  [[0, 0], [0, 1], [0, 2], [1, 2], [2, 2]], [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2]],
];
const WEIGHTS = [2, 6, 6, 7, 7, 5, 5, 3, 3, 7, 2, 5, 5, 5, 5, 4, 4, 4, 4, 4, 4, 3, 3, 2, 2];
const STAMP_COST = 2;
const FINAL_STRETCH = 0.85;
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

class Board {
  constructor(n) {
    this.n = n;
    this.help = n === 6 ? 0.75 : 0.55;
    this.ease = 0;
    this.charge = 0;
    this.occ = new Array(n * n).fill(0);
    this.painted = new Array(n * n).fill(0);
  }
  idx(x, y) { return y * this.n + x; }
  paintedCount() { return this.painted.reduce((a, b) => a + b, 0); }
  inFinalStretch() { return this.paintedCount() >= this.n * this.n * FINAL_STRETCH; }
  chargeNeeded() { return this.inFinalStretch() ? 1 : STAMP_COST; }
  done() { return this.paintedCount() === this.n * this.n; }
  static size(s) { return s.reduce(([w, h], [x, y]) => [Math.max(w, x + 1), Math.max(h, y + 1)], [0, 0]); }
  canPlace(s, x, y) {
    for (const [cx0, cy0] of s) {
      const cx = x + cx0, cy = y + cy0;
      if (cx < 0 || cy < 0 || cx >= this.n || cy >= this.n) return false;
      if (this.charge < STAMP_COST && this.occ[this.idx(cx, cy)] !== 0) return false;
    }
    return true;
  }
  fitsAnywhere(s) {
    for (let y = 0; y < this.n; y++) for (let x = 0; x < this.n; x++) if (this.canPlace(s, x, y)) return true;
    return false;
  }
  linesIf(s, x, y) {
    const add = new Set(s.map(([cx, cy]) => this.idx(x + cx, y + cy)));
    const rows = [], cols = [];
    for (let r = 0; r < this.n; r++) {
      let full = true;
      for (let c = 0; c < this.n && full; c++) { const i = this.idx(c, r); if (this.occ[i] === 0 && !add.has(i)) full = false; }
      if (full) rows.push(r);
    }
    for (let c = 0; c < this.n; c++) {
      let full = true;
      for (let r = 0; r < this.n && full; r++) { const i = this.idx(c, r); if (this.occ[i] === 0 && !add.has(i)) full = false; }
      if (full) cols.push(c);
    }
    return { rows, cols };
  }
  // The cells a legal drop changes: shared by the preview and the placement (stroke()).
  stroke(s, x, y) {
    const stamped = this.charge === STAMP_COST;
    const lines = stamped ? { rows: [], cols: [] } : this.linesIf(s, x, y);
    const cleared = [];
    for (const r of lines.rows) for (let c = 0; c < this.n; c++) cleared.push([c, r]);
    for (const c of lines.cols) for (let r = 0; r < this.n; r++) if (!lines.rows.includes(r)) cleared.push([c, r]);
    const footprint = stamped ? s.map(([cx, cy]) => [x + cx, y + cy]) : [];
    const newly = [...cleared, ...footprint].filter(([px, py]) => this.painted[this.idx(px, py)] === 0);
    const splashed = [];
    if (cleared.length && this.inFinalStretch()) {
      const key = ([px, py]) => px + "," + py;
      const taken = new Set(newly.map(key));
      for (const [px, py] of cleared) {
        for (const [dx, dy] of DIRS) {
          const q = [px + dx, py + dy];
          if (q[0] >= 0 && q[1] >= 0 && q[0] < this.n && q[1] < this.n && this.painted[this.idx(q[0], q[1])] === 0 && !taken.has(key(q))) {
            taken.add(key(q));
            splashed.push(q);
          }
        }
      }
      newly.push(...splashed);
    }
    return { rows: lines.rows, cols: lines.cols, cleared, footprint, newly, splashed, stamped };
  }
  place(s, x, y) {
    const result = this.stroke(s, x, y);
    if (!result.stamped) for (const [cx, cy] of s) this.occ[this.idx(x + cx, y + cy)] = 1;
    for (const [px, py] of result.cleared) this.occ[this.idx(px, py)] = 0;
    for (const [px, py] of result.newly) this.painted[this.idx(px, py)] = 1;
    if (result.stamped) this.charge = 0;
    this.charge += result.rows.length + result.cols.length;
    if (this.charge >= this.chargeNeeded()) this.charge = STAMP_COST;
    return result;
  }
  clearBlocks() { this.occ.fill(0); }
  clone() {
    const b = new Board(this.n);
    Object.assign(b, { help: this.help, ease: this.ease, charge: this.charge, occ: [...this.occ], painted: [...this.painted] });
    return b;
  }
  // Dealer: three shapes, preferring sets that can all be placed (and, with chance `help`, the
  // one whose best move paints the most).
  randomShape() {
    const weights = WEIGHTS.map((w, i) => this.ease > 0 ? w * Math.max(0.1, 1 + this.ease * (3 - Math.min(SHAPES[i].length, 5)) * 0.5) : w);
    let r = Math.random() * weights.reduce((a, b) => a + b, 0);
    for (let i = 0; i < weights.length; i++) { r -= weights[i]; if (r < 0) return i; }
    return 0;
  }
  shapeOk(i) { const [w, h] = Board.size(SHAPES[i]); return w <= this.n && h <= this.n && !(this.n <= 6 && i === 10); }
  deal() {
    let best = [], bestScore = -1;
    const helping = Math.random() < this.help;
    for (let tries = 0; tries < 6; tries++) {
      const set = [];
      while (set.length < 3) { const s = this.randomShape(); if (this.shapeOk(s)) set.push(s); }
      const ok = this.allPlaceable(set);
      const sc = ok ? 1 + (helping ? this.bestGain(set) : Math.random()) : 0;
      if (sc > bestScore) { bestScore = sc; best = set; }
      if (!helping && ok) break;
    }
    if (bestScore <= 0) {
      const probe = this.clone();
      best = [];
      for (let k = 0; k < 3; k++) {
        let shape = this.randomShape();
        if (!this.shapeOk(shape) || !probe.fitsAnywhere(SHAPES[shape])) shape = 0;
        const mv = probe.bestMove(SHAPES[shape]);
        if (mv) probe.place(SHAPES[shape], mv.x, mv.y);
        best.push(shape);
      }
      best.sort(() => Math.random() - 0.5);
    }
    return best;
  }
  allPlaceable(set) {
    for (const order of [[0, 1, 2], [2, 1, 0]]) {
      const b = this.clone();
      let good = true;
      for (const k of order) {
        const mv = b.bestMove(SHAPES[set[k]]);
        if (!mv) { good = false; break; }
        b.place(SHAPES[set[k]], mv.x, mv.y);
      }
      if (good) return true;
    }
    return false;
  }
  bestGain(set) {
    return Math.max(0, ...set.map((s) => this.bestMove(SHAPES[s])?.gain ?? 0));
  }
  // Best spot for a shape (lines and new paint, plus a snug fit until a stamp is ready).
  bestMove(s) {
    let best = null;
    const [w, h] = Board.size(s);
    for (let y = 0; y <= this.n - h; y++) {
      for (let x = 0; x <= this.n - w; x++) {
        if (!this.canPlace(s, x, y)) continue;
        const st = this.stroke(s, x, y);
        const lines = st.rows.length + st.cols.length;
        let sc = lines * 3 + st.newly.length * 2 + Math.random() * 0.05;
        if (this.charge < STAMP_COST) sc += this.fit(s, x, y);
        if (!best || sc > best.score) best = { x, y, score: sc, gain: lines * 2 + st.newly.length };
      }
    }
    return best;
  }
  fit(s, x, y) {
    const n = this.n, w = n + 2;
    const pad = new Array(w * w).fill(1);
    for (let yy = 0; yy < n; yy++) for (let xx = 0; xx < n; xx++) pad[(yy + 1) * w + xx + 1] = this.occ[yy * n + xx] ? 1 : 0;
    const cells = s.map(([cx, cy]) => (y + cy + 1) * w + x + cx + 1);
    for (const j of cells) pad[j] = 2;
    let snug = 0, holes = 0;
    for (const j of cells) {
      for (const o of [1, -1, w, -w]) {
        const q = j + o;
        if (pad[q] === 1) snug++;
        else if (pad[q] === 0 && pad[q + 1] && pad[q - 1] && pad[q + w] && pad[q - w]) holes++;
      }
    }
    return snug * 0.35 - holes * 1.5;
  }
}

// ── Picture of the week (scripts/paint/weekly.gd): the same pieces for everyone ─────────────────
// window.WEEKS (weeks.js, written by Godot) holds every vetted week's picture and pieces as letters.
const LINK_DIGITS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
const CLEAR = -1;
function weekOf(day) { return Math.floor((day + 3) / 7); }  // weeks start on Monday, UTC
function thisWeek() { return weekOf(Math.floor(Date.now() / 86400000)); }
// "Dec 21 – 27" / "21 – 27 déc." (the app's dates_text).
function weekDates(w) {
  const day = (k) => new Date(((w * 7 - 3) + k) * 86400000);
  const month = (d) => d.toLocaleDateString(french ? "fr-FR" : "en-US", { month: "short", timeZone: "UTC" });
  const [a, b] = [day(0), day(6)];
  const same = a.getUTCMonth() === b.getUTCMonth();
  if (french) return same ? `${a.getUTCDate()} – ${b.getUTCDate()} ${month(b)}` : `${a.getUTCDate()} ${month(a)} – ${b.getUTCDate()} ${month(b)}`;
  return same ? `${month(a)} ${a.getUTCDate()} – ${b.getUTCDate()}` : `${month(a)} ${a.getUTCDate()} – ${month(b)} ${b.getUTCDate()}`;
}
// A week's page data, in the paint page's shape plus its week and pieces; null if weeks.js lacks it.
function weekData(w) {
  const entry = (window.WEEKS?.weeks || []).find((e) => e.w === w);
  if (!entry) return null;
  return { level: 0, name: entry.name, fr: entry.fr, size: 12, palette: entry.palette, picture: entry.picture, moves: 0,
    week: w, pieces: [...entry.pieces].map((c) => c.charCodeAt(0) - 65) };
}
// A run's moves in a link: two characters each (slot * 144 + y * 12 + x; 432 = the clear).
function encodeLog(log) {
  return log.map(([slot, x, y]) => { const v = slot === CLEAR ? 432 : slot * 144 + y * 12 + x; return LINK_DIGITS[v >> 6] + LINK_DIGITS[v & 63]; }).join("");
}
function decodeLog(text) {
  const log = [];
  for (let k = 0; k + 1 < text.length; k += 2) {
    const v = LINK_DIGITS.indexOf(text[k]) * 64 + LINK_DIGITS.indexOf(text[k + 1]);
    if (v < 0 || v > 432) return null;
    log.push(v === 432 ? [CLEAR, 0, 0] : [Math.floor(v / 144), v % 12, Math.floor((v % 144) / 12)]);
  }
  return log;
}
// Plays a run's moves on the week's pieces: {board, tray, dealt, moves, cleared, ok (every move fit)}.
function replayWeek(data, log) {
  const board = new Board(data.size);
  let dealt = 0, moves = 0, cleared = false, ok = true;
  const deal = () => [0, 1, 2].map(() => data.pieces[dealt++ % data.pieces.length]);
  let tray = deal();
  for (const [slot, x, y] of log) {
    if (slot === CLEAR) { if (cleared) { ok = false; break; } cleared = true; board.clearBlocks(); continue; }
    if (!(slot >= 0 && slot <= 2) || tray[slot] === null || !board.canPlace(SHAPES[tray[slot]], x, y) || board.done()) { ok = false; break; }
    board.place(SHAPES[tray[slot]], x, y);
    tray[slot] = null;
    moves++;
    if (!board.done() && tray.every((s) => s === null)) tray = deal();
  }
  return { board, tray, dealt, moves, cleared, ok };
}
// A shared ?w= link: {week, moves (0 when they don't replay to a finished picture)}.
function decodeWeek(payload) {
  if (!payload || !/^[A-Za-z0-9_-]{1,4096}$/.test(payload)) return null;
  try {
    const json = new TextDecoder().decode(Uint8Array.from(atob(payload.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0)));
    const link = JSON.parse(json);
    const data = Number.isInteger(link.w) ? weekData(link.w) : null;
    if (!data) return null;
    const log = typeof link.l === "string" ? decodeLog(link.l) : null;
    const run = log ? replayWeek(data, log) : null;
    const verified = run && run.ok && run.board.done() && run.moves === Number(link.m);
    return { week: link.w, moves: verified ? run.moves : 0 };
  } catch { return null; }
}
function store(key, fallback) { try { return JSON.parse(localStorage.getItem(key) || "null") ?? fallback; } catch { return fallback; } }
function keep(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* not kept */ } }

// Pictures painted on this device (localStorage), by name.
function painted() {
  try { return JSON.parse(localStorage.getItem("brushy-painted") || "[]"); } catch { return []; }
}
function remember(name) {
  const names = painted();
  if (!names.includes(name)) names.push(name);
  try { localStorage.setItem("brushy-painted", JSON.stringify(names)); } catch { /* not kept */ }
}

// ── The page ───────────────────────────────────────────────────────────────────────────────────
function decode(payload) {
  if (!payload || !/^[A-Za-z0-9_-]{1,4096}$/.test(payload)) throw new Error("Invalid link");
  const json = new TextDecoder().decode(Uint8Array.from(atob(payload.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0)));
  const data = JSON.parse(json);
  const { size, palette, picture } = data;
  if (!Number.isInteger(size) || size < 6 || size > 10 || !Array.isArray(palette) || palette.length > 26
    || !palette.every((c) => typeof c === "string" && /^[\da-f]{6}$/.test(c))
    || typeof picture !== "string" || picture.length !== size * size
    || [...picture].some((l) => l.charCodeAt(0) < 65 || l.charCodeAt(0) >= 65 + palette.length)) throw new Error("Invalid picture");
  return { level: Number(data.level) || 0, name: String(data.name || ""), fr: String(data.fr || data.name || ""),
    size, palette, picture, moves: Math.max(0, Number(data.moves) || 0) };
}

// ── Secret pictures (tools/marketing/secret/): drawn by a player, carried whole by the link ─────
// ?s= is the version (1), the size, one letter per square (A = SECRET_COLORS[0]) and, after a dot,
// the note in base64url. SECRET_COLORS is the game's palette (pictures.gd COLORS, checked by the
// build): append only, or pictures already sent change colour.
const SECRET_COLORS = ["ffc6a5", "9fd6ff", "b5e69b", "c9b6ff", "ff5a5f", "ff9aa2", "ff9f40", "ffd23f", "4cc46a", "a5e887",
  "3a86ff", "8ecbff", "8f6bff", "ffb3de", "2b2a33", "ffffff", "9c6644", "d9a066", "b9c0cc"];
const NOTE_MAX = 80;
// One line of plain text, never a link: anyone can write a note that shows on this site.
function hasLink(note) { return /:\/\/|www\.|[^\s.]\.[a-z]{2,}(\/|\s|$)/i.test(note); }
function cleanNote(note) {
  const text = [...String(note).replace(/[\p{Cc}\p{Zl}\p{Zp}\u202a-\u202e\u2066-\u2069]+/gu, " ").replace(/\s+/g, " ").trim()].slice(0, NOTE_MAX).join("").trim();
  return hasLink(text) ? "" : text;
}
function encodeSecret(size, cells, note) {
  const text = cleanNote(note);
  const tail = text ? "." + btoa(String.fromCharCode(...new TextEncoder().encode(text))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "") : "";
  return `1${String.fromCharCode(65 + size)}${cells.map((c) => String.fromCharCode(65 + c)).join("")}${tail}`;
}
// A link's picture in the paint page's shape plus {secret, note}; null when it doesn't hold one.
function decodeSecret(payload) {
  const parts = /^1([G-K])([A-Z]{36,100})(?:\.([A-Za-z0-9_-]{1,480}))?$/.exec(payload || "");
  if (!parts) return null;
  const size = parts[1].charCodeAt(0) - 65, picture = parts[2];
  if (picture.length !== size * size || [...picture].some((c) => c.charCodeAt(0) - 65 >= SECRET_COLORS.length)) return null;
  let note = "";
  try {
    if (parts[3]) note = cleanNote(new TextDecoder().decode(Uint8Array.from(atob(parts[3].replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0))));
  } catch { /* the picture still plays without its note */ }
  return { level: 0, name: "", fr: "", size, palette: SECRET_COLORS, picture, moves: 0, secret: true, note };
}

function play(data) {
  const n = data.size;
  const $ = (id) => document.getElementById(id);
  const boardEl = $("board"), trayEl = $("tray");
  const colorAt = (i) => "#" + data.palette[data.picture.charCodeAt(i) - 65];
  const name = french ? data.fr : data.name;
  const weekly = Array.isArray(data.pieces);  // the Picture of the week: the week's pieces, in order
  let board, tray, moves, ease = 0, continued, selected = -1, drag = null, preview = null, message = "";
  let dealt = 0, log = [], newBest = false;
  // A secret picture's player has usually never seen the game: it opens like the app's first level
  // (one domino completes a row and a column), deals light pieces and never runs out of clears.
  const secret = data.secret === true;
  const gap = { x: (n >> 1) - 1, y: n >> 1 };
  let opening = false;

  if (secret) {
    $("subtitle").textContent = t("A friend hid a picture for you");
    document.querySelector("h1").textContent = t("What is it?");
  } else if (weekly) {
    $("subtitle").textContent = data.moves > 0
      ? t("A friend painted it in {moves} moves with these pieces. Your turn!", { moves: data.moves })
      : t("{dates} · the same pieces for everyone", { dates: weekDates(data.week) });
    document.querySelector("h1").textContent = t("Picture of the week");
    document.querySelector(".rule").textContent = t("Same pieces for everyone, in the same order. Fewest moves wins.");
  } else {
    $("subtitle").textContent = data.moves > 0
      ? t("A friend painted it in {moves} moves. Your turn!", { moves: data.moves })
      : t("Mystery picture · {size}×{size}", { size: n });
  }
  boardEl.style.setProperty("--size", n);
  const cells = [];
  for (let i = 0; i < n * n; i++) {
    const cell = document.createElement("div");
    cell.className = "cell";
    cell.style.setProperty("--paint", colorAt(i));
    cell.setAttribute("aria-label", t("Row {row}, column {column}", { row: Math.floor(i / n) + 1, column: (i % n) + 1 }));
    cell.addEventListener("click", () => { if (selected >= 0 && !drag) drop(selected, i % n, Math.floor(i / n)); });
    boardEl.append(cell);
    cells.push(cell);
  }
  // As in the game: the edges count the squares each column and row still has to paint.
  const frame = document.createElement("div"), counters = [[], []];
  frame.className = "frame";
  frame.style.setProperty("--size", n);
  boardEl.replaceWith(frame);
  for (const [side, edge] of [["columns", counters[0]], ["rows", counters[1]]]) {
    const line = document.createElement("div");
    line.className = "counters " + side;
    line.setAttribute("aria-hidden", "true");
    for (let k = 0; k < n; k++) edge.push(line.appendChild(document.createElement("span")));
    frame.append(line);
  }
  frame.append(boardEl);
  const legend = document.createElement("p");
  legend.className = "legend";
  legend.append(document.createElement("i"), t("A dot: there’s still picture to paint under that block."));
  trayEl.after(legend);

  function start() {
    board = new Board(n);
    board.ease = ease;
    moves = 0;
    continued = false;
    dealt = 0;
    log = [];
    newBest = false;
    tray = [null, null, null];
    if (secret) {
      board.help = 1;
      board.ease = 1;
      for (let k = 0; k < n; k++) {
        if (k !== gap.x && k !== gap.x + 1) board.occ[board.idx(k, gap.y)] = 1;
        if (k !== gap.y) board.occ[board.idx(gap.x, k)] = 1;
      }
      opening = true;
      tray = [1, 9, 11];
      render();
      return;
    }
    deal();
  }

  function deal() {
    tray = weekly ? [0, 1, 2].map(() => data.pieces[dealt++ % data.pieces.length]) : board.deal();
    render();
  }

  // The week's run, kept on this device so a closed tab picks up where it left off.
  function saveRun() { if (weekly) keep("brushy-weekly-run", board.done() ? null : { w: data.week, log }); }
  function resume() {
    const saved = store("brushy-weekly-run", null);
    if (!weekly || !saved || saved.w !== data.week || !Array.isArray(saved.log)) return;
    const run = replayWeek(data, saved.log);
    if (!run.ok || run.board.done()) return;
    Object.assign(board, { charge: run.board.charge, occ: run.board.occ, painted: run.board.painted });
    tray = run.tray;
    dealt = run.dealt;
    moves = run.moves;
    continued = run.cleared;
    log = saved.log;
    render();
  }

  function stuck() {
    return !board.done() && tray.every((s) => s === null || !board.fitsAnywhere(SHAPES[s]));
  }

  function drop(slot, x, y) {
    const shape = SHAPES[tray[slot]];
    if (!board.canPlace(shape, x, y)) {
      message = t("That piece doesn’t fit there.");
      render();
      return false;
    }
    const result = board.place(shape, x, y);
    for (const [px, py] of result.newly) cells[board.idx(px, py)].classList.add("pop");
    setTimeout(() => cells.forEach((c) => c.classList.remove("pop")), 260);
    tray[slot] = null;
    selected = -1;
    moves++;
    opening = false;
    message = "";
    log.push([slot, x, y]);
    if (!board.done() && tray.every((s) => s === null)) deal();
    saveRun();
    render();
    return true;
  }

  function render() {
    const won = board.done();
    const final = board.inFinalStretch() && !won;
    const ghost = new Set(), lines = new Set();
    if (preview && tray[preview.slot] !== null) {
      const shape = SHAPES[tray[preview.slot]];
      if (board.canPlace(shape, preview.x, preview.y)) {
        for (const [cx, cy] of shape) ghost.add(board.idx(preview.x + cx, preview.y + cy));
        const st = board.stroke(shape, preview.x, preview.y);
        for (const [px, py] of [...st.cleared, ...st.splashed]) lines.add(board.idx(px, py));
      }
    }
    cells.forEach((cell, i) => {
      cell.classList.toggle("painted", board.painted[i] === 1);
      cell.classList.toggle("block", board.occ[i] !== 0 && !won);
      cell.classList.toggle("final", final && board.painted[i] === 0);
      cell.classList.toggle("ghost", ghost.has(i));
      cell.classList.toggle("line", lines.has(i));
      cell.classList.toggle("target", opening && (i === board.idx(gap.x, gap.y) || i === board.idx(gap.x + 1, gap.y)));
    });
    counters.forEach((edge, side) => edge.forEach((counter, k) => {
      let left = 0;
      for (let j = 0; j < n; j++) left += 1 - board.painted[side === 0 ? board.idx(k, j) : board.idx(j, k)];
      counter.textContent = left === 0 ? "✓" : left;
      counter.className = left === 0 ? "full" : left <= 3 ? "few" : "";
    }));
    frame.classList.toggle("won", won);
    boardEl.classList.toggle("won", won);
    const pct = Math.round(100 * board.paintedCount() / (n * n));
    $("bar").style.width = pct + "%";
    $("pct").textContent = t("{pct}% painted", { pct });
    $("moves").textContent = moves === 1 ? t("1 move") : t("{moves} moves", { moves });
    const ready = board.charge === STAMP_COST;
    $("meter").classList.toggle("ready", ready);
    $("meter").textContent = message || (opening ? t("Drag the first piece onto the gold squares.")
      : moves === 0 && !weekly ? t("Drag a piece onto the grid. A full line paints what’s hidden there.") : ready ? t("Stamp ready: the next piece paints through blocks.")
      : final ? t("Final stretch: one line charges the stamp, lines splash paint.")
        : t("Stamp {charge}/{needed}: clear two lines to charge it.", { charge: board.charge, needed: board.chargeNeeded() }));
    if (!drag) trayEl.replaceChildren(...tray.map((s, slot) => slotButton(s, slot, ready)));  // kept while dragging
    const isStuck = stuck();
    $("stuck").hidden = !isStuck;
    $("keep").hidden = continued && !secret;
    $("play").hidden = won;
    $("won").hidden = !won;
    if (won) showWin();
  }

  function slotButton(s, slot, ready) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "slot";
    button.setAttribute("aria-label", t("Piece {number}", { number: slot + 1 }));
    if (s === null) { button.disabled = true; return button; }
    button.classList.toggle("selected", selected === slot);
    button.classList.toggle("stamp", ready);
    const graphic = shapeGraphic(SHAPES[s]);
    graphic.style.setProperty("--cell", `min(1.1rem, ${(4.9 / Math.max(...Board.size(SHAPES[s]))).toFixed(2)}rem)`);
    button.append(graphic);
    // A tap selects (endDrag); a click with no pointer (keyboard) selects here.
    button.addEventListener("click", (event) => { if (event.detail === 0) { selected = selected === slot ? -1 : slot; render(); } });
    button.addEventListener("pointerdown", (event) => startDrag(event, slot));
    return button;
  }

  function shapeGraphic(shape) {
    const graphic = document.createElement("span");
    graphic.className = "shape";
    for (const [x, y] of shape) {
      const tile = document.createElement("span");
      tile.className = "tile";
      tile.style.gridArea = `${y + 1} / ${x + 1}`;
      graphic.append(tile);
    }
    return graphic;
  }

  // Dragging: the piece rides above the finger (on touch) so the finger never hides the board.
  function startDrag(event, slot) {
    if (event.button > 0) return;
    const shape = SHAPES[tray[slot]];
    const [w, h] = Board.size(shape);
    const floating = shapeGraphic(shape);
    floating.classList.add("floating");
    if (board.charge === STAMP_COST) floating.classList.add("stamp");
    document.body.append(floating);
    drag = { slot, floating, w, h, moved: false, sx: event.clientX, sy: event.clientY, touch: event.pointerType !== "mouse" };
    // On the window, not the button: the tray is redrawn while dragging, and the old button goes.
    event.preventDefault();
    event.currentTarget.classList.add("lifted");
    window.addEventListener("pointermove", moveDrag);
    window.addEventListener("pointerup", endDrag);
    window.addEventListener("pointercancel", endDrag);
    moveDrag(event);
  }

  function cellSize() { return cells[1].getBoundingClientRect().left - cells[0].getBoundingClientRect().left; }

  function moveDrag(event) {
    if (!drag) return;
    drag.moved ||= Math.hypot(event.clientX - drag.sx, event.clientY - drag.sy) > 8;
    const size = cellSize();
    const left = event.clientX - drag.w * size / 2;
    const top = event.clientY - drag.h * size / 2 - (drag.touch ? size * 1.6 : 0);
    Object.assign(drag.floating.style, { left: left + "px", top: top + "px" });
    drag.floating.style.setProperty("--cell", size - 3 + "px");
    const origin = cells[0].getBoundingClientRect();
    const x = Math.round((left - origin.left) / size), y = Math.round((top - origin.top) / size);
    const inside = x > -drag.w && y > -drag.h && x < n && y < n;
    preview = drag.moved && inside ? { slot: drag.slot, x, y } : null;
    render();
  }

  function endDrag() {
    window.removeEventListener("pointermove", moveDrag);
    window.removeEventListener("pointerup", endDrag);
    window.removeEventListener("pointercancel", endDrag);
    if (!drag) return;
    const was = drag;
    drag = null;
    was.floating.remove();
    const target = preview;
    preview = null;
    if (!was.moved) {
      selected = selected === was.slot ? -1 : was.slot;  // a tap: then tap a square for the top-left
      render();
    } else if (target) drop(target.slot, target.x, target.y);
    else render();
  }

  $("keep").addEventListener("click", () => {
    continued = true;
    board.clearBlocks();
    if (weekly) { log.push([CLEAR, 0, 0]); saveRun(); render(); } else deal();  // the week's tray stays
  });
  $("retry").addEventListener("click", () => { if (!weekly) ease = Math.min(1, ease + 0.5); start(); saveRun(); });
  $("again").addEventListener("click", () => start());

  function shareUrl() {
    const url = new URL(location.href);
    if (weekly) {
      const json = JSON.stringify({ v: 1, w: data.week, m: moves, l: encodeLog(log) });
      url.search = "";
      url.searchParams.set("w", btoa(json).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""));
      url.hash = "";
      return url;
    }
    const json = JSON.stringify({ v: 1, level: data.level, name: data.name, fr: data.fr, size: n, palette: data.palette, picture: data.picture, moves });
    const bytes = new TextEncoder().encode(json);
    url.searchParams.set("p", btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""));
    url.hash = "";
    return url;
  }

  function showWin() {
    if (weekly) return showWeekWin();
    if (secret) {
      for (const element of [document.querySelector("h1"), document.querySelector(".rule"), document.querySelector(".hud")]) element.hidden = true;
      $("title").textContent = data.note || t("Ta-da!");
      $("result").textContent = t("Revealed in {moves} moves.", { moves });
      return;
    }
    remember(data.name);
    const done = samples().filter((sample) => painted().includes(sample.name)).length;
    if (done > 0) {
      $("promo-title").textContent = t("You’ve painted {done} of the first {count} pictures. {more} more are waiting in the app.",
        { done, count: samples().length, more: 225 - done });
    }
    $("title").textContent = t("{name}!", { name });
    $("result").textContent = data.moves === 0 ? t("Painted in {moves} moves.", { moves })
      : moves < data.moves ? t("You beat your friend: {moves} moves to {sent}!", { moves, sent: data.moves })
        : moves === data.moves ? t("Same as your friend: {moves} moves!", { moves })
          : t("Your friend did it in {sent}. Try again?", { sent: data.moves });
    $("share").hidden = typeof navigator.share !== "function";
    $("next").hidden = nextPicture() === "";
  }

  function showWeekWin() {
    const bests = store("brushy-weekly", {});
    if (!newBest && !(bests[data.week] <= moves)) {
      newBest = true;
      bests[data.week] = moves;
      keep("brushy-weekly", bests);
    }
    $("title").textContent = t("{name}!", { name });
    $("result").textContent = (data.moves === 0 ? t("Painted in {moves} moves.", { moves })
      : moves < data.moves ? t("You beat your friend: {moves} moves to {sent}!", { moves, sent: data.moves })
        : moves === data.moves ? t("Same as your friend: {moves} moves!", { moves })
          : t("Your friend did it in {sent}. Try again?", { sent: data.moves }))
      + " " + (newBest ? t("New best this week!") : t("Your best this week: {moves} moves.", { moves: bests[data.week] }));
    $("share").hidden = typeof navigator.share !== "function";
    $("next").hidden = true;
    $("again").textContent = t("Play again for fewer moves");
    $("promo-title").textContent = t("A new Picture of the week every Monday, 225 more pictures and a Daily Print in the app.");
  }

  // The first sheet's pictures, one after another (a shared picture leads to the first of them).
  // The first sheet's pictures not yet painted on this device, in order after this one.
  function samples() {
    return (document.body.dataset.more || "").split(",").filter(Boolean)
      .map((payload) => { try { return { payload, name: decode(payload).name }; } catch { return null; } })
      .filter(Boolean);
  }
  function nextPicture() {
    const more = samples();
    const at = more.findIndex((sample) => sample.name === data.name);
    const order = [...more.slice(at + 1), ...more.slice(0, Math.max(at, 0))];
    return order.find((sample) => !painted().includes(sample.name))?.payload ?? "";
  }
  $("next").addEventListener("click", () => {
    const url = new URL(location.href);
    url.searchParams.set("p", nextPicture());
    location.href = url.href;
  });

  $("share").addEventListener("click", async () => {
    try {
      const text = weekly ? t("I painted the Picture of the week, {name}, in {moves} moves. Same pieces for everyone: can you beat me?", { name, moves })
        : t("I painted {name} in {moves} moves. Can you do better?", { name, moves });
      await navigator.share({ title: "Brushy Blocks", text, url: shareUrl().href });
    } catch { /* closed */ }
  });
  $("copy").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(shareUrl().href);
      $("share-status").textContent = t("Link copied.");
    } catch {
      history.replaceState(null, "", shareUrl());
      $("share-status").textContent = t("Copy the link from your address bar.");
    }
  });

  start();
  resume();
  return { board: () => board, tray: () => tray, moves: () => moves, log: () => log };
}

function translatePage() {
  if (!french) return;
  document.documentElement.lang = "fr";
  for (const element of document.querySelectorAll("[data-i18n]")) element.textContent = t(element.textContent.trim());
}

if (!window.PAINT_TEST && document.body.dataset.starters === undefined) {
  translatePage();
  const query = new URLSearchParams(location.search);
  let data;
  if (window.WEEKS) {
    // The weekly page: a friend's week (?w=, with their moves if they replay) or this week's.
    const shared = decodeWeek(query.get("w"));
    const weeks = window.WEEKS.weeks;
    const now = Math.min(Math.max(thisWeek(), weeks[0].w), weeks[weeks.length - 1].w);
    data = weekData(shared ? shared.week : now);
    data.moves = shared ? shared.moves : 0;
  } else {
    try { data = decode(query.get("p") ?? document.body.dataset.sample); } catch { data = decode(document.body.dataset.sample); }
  }
  window.PAINT_GAME = play(data);
}
