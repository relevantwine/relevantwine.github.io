"use strict";
// Hide a picture for a friend: with ?s= the page plays the hidden picture (paint.js, which also
// writes and reads the links); without it, this editor draws one. Nothing is stored on a server.
(() => {
  const N = 8;
  const $ = (id) => document.getElementById(id);
  const SKY = 1, BLACK = 14;
  const NOTES = ["Merry Christmas!", "Happy New Year!", "Happy birthday!", "I love you", "Thank you!", "Guess who?"];
  // Pictures and notes that suit the month come first.
  const SEASONS = { 12: ["XMAS TREE", "GIFT", "SNOWMAN", "CANDY CANE"], 1: ["STAR", "SNOWMAN"], 2: ["HEART", "ROSE"], 10: ["GHOST", "HALLOWEEN"] };
  Object.assign(FR, {
    "Use two colours or more": "Deux couleurs minimum", "No links in the note": "Pas de lien dans le mot", "Copy the link above": "Copiez le lien ci-dessus",
  });
  translatePage();
  const query = new URLSearchParams(location.search);
  const received = decodeSecret(query.get("s"));
  if (received) {
    $("player").hidden = false;
    $("maker").remove();
    window.PAINT_GAME = play(received);
    return;
  }
  $("player").remove();
  $("maker").hidden = false;
  if (query.has("s")) $("maker-status").textContent = t("This link doesn’t hold a picture. Hide one of your own!");

  const month = new Date().getMonth() + 1;
  const first = SEASONS[month] || [];
  const starters = JSON.parse(document.body.dataset.starters);
  const rank = (s) => (first.includes(s.name) ? first.indexOf(s.name) : first.length + starters.indexOf(s));
  starters.sort((a, b) => rank(a) - rank(b));
  const toCells = (picture) => [...picture].map((c) => c.charCodeAt(0) - 65);

  let cells, color = 4, filling = false, undo = [], stroke = null, said = "", saidTimer = 0;
  const draft = store("brushy-secret-draft", null);
  const good = Array.isArray(draft?.cells) && draft.cells.length === N * N && draft.cells.every((c) => Number.isInteger(c) && c >= 0 && c < SECRET_COLORS.length);
  cells = good ? draft.cells : toCells(starters[0].picture);
  $("note").value = good && typeof draft.note === "string" ? draft.note : "";

  const squares = cells.map(() => $("canvas").appendChild(document.createElement("i")));
  for (const starter of starters) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "starter";
    button.setAttribute("aria-label", french ? starter.fr : starter.name);
    for (const c of toCells(starter.picture)) button.appendChild(document.createElement("i")).style.background = "#" + SECRET_COLORS[c];
    button.addEventListener("click", () => { remember(); cells = toCells(starter.picture); render(); });
    $("starters").append(button);
  }
  SECRET_COLORS.forEach((hex, c) => {
    const button = document.createElement("button");
    button.type = "button";
    button.style.background = "#" + hex;
    button.setAttribute("aria-label", "#" + hex);
    button.addEventListener("click", () => { color = c; render(); });
    $("palette").append(button);
  });
  const notes = NOTES.slice(month === 12 ? 0 : month === 1 ? 1 : 2);
  for (const text of notes) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = t(text);
    button.addEventListener("click", () => { $("note").value = t(text); render(); });
    $("notes").append(button);
  }

  function remember() { $("link").hidden = true; undo.push([...cells]); if (undo.length > 60) undo.shift(); }
  function url() {
    const link = new URL(location.pathname, location.href);
    link.searchParams.set("s", encodeSecret(N, cells, $("note").value));
    return link.href;
  }
  const words = () => t("I hid a picture for you. Clear the lines to see what it is:");
  function render() {
    squares.forEach((square, i) => { square.style.background = "#" + SECRET_COLORS[cells[i]]; });
    [...$("palette").children].forEach((button, c) => button.setAttribute("aria-pressed", String(c === color)));
    $("fill").setAttribute("aria-pressed", String(filling));
    $("undo").disabled = undo.length === 0;
    const plain = new Set(cells).size < 2, linked = hasLink($("note").value);
    $("send-status").textContent = plain ? t("Use at least two colours, or there’s nothing to find.") : linked ? t("The note can’t hold a link.") : "";
    for (const id of ["send", "copy-secret"]) $(id).disabled = plain || linked;
    // The button itself says why it waits, or what it just did: it is the one thing always in sight.
    $("send").textContent = plain ? t("Use two colours or more") : linked ? t("No links in the note") : said || t("Send to a friend");
    if (!$("link").hidden) $("link").value = url();
    for (const [id, href] of [["whatsapp", "https://wa.me/?text=" + encodeURIComponent(words() + " " + url())], ["try", url()]]) {
      if (plain || linked) $(id).removeAttribute("href"); else $(id).href = href;
    }
    keep("brushy-secret-draft", { cells, note: $("note").value });
  }

  // Drawing: one stroke (a press to its release) is one undo.
  function squareAt(event) {
    const box = squares[0].getBoundingClientRect(), next = squares[1].getBoundingClientRect();
    const step = next.left - box.left;
    const x = Math.floor((event.clientX - box.left) / step), y = Math.floor((event.clientY - box.top) / step);
    return x >= 0 && y >= 0 && x < N && y < N ? y * N + x : -1;
  }
  function flood(at) {
    const from = cells[at];
    if (from === color) return;
    const stack = [at];
    while (stack.length) {
      const i = stack.pop();
      if (cells[i] !== from) continue;
      cells[i] = color;
      if (i % N > 0) stack.push(i - 1);
      if (i % N < N - 1) stack.push(i + 1);
      if (i >= N) stack.push(i - N);
      if (i < N * (N - 1)) stack.push(i + N);
    }
  }
  $("canvas").addEventListener("pointerdown", (event) => {
    const at = squareAt(event);
    if (at < 0 || event.button > 0) return;
    event.preventDefault();
    remember();
    if (filling) flood(at); else { cells[at] = color; stroke = event.pointerId; }
    render();
  });
  window.addEventListener("pointermove", (event) => {
    if (stroke !== event.pointerId) return;
    const at = squareAt(event);
    if (at >= 0 && cells[at] !== color) { cells[at] = color; render(); }
  });
  for (const type of ["pointerup", "pointercancel"]) window.addEventListener(type, (event) => { if (stroke === event.pointerId) stroke = null; });
  $("undo").addEventListener("click", () => { if (undo.length) cells = undo.pop(); render(); });
  $("fill").addEventListener("click", () => { filling = !filling; render(); });
  $("clear").addEventListener("click", () => { remember(); cells = new Array(N * N).fill(SKY); if (color === SKY) color = BLACK; render(); });
  $("note").addEventListener("input", render);

  // On the Send button for a moment.
  function say(text) {
    said = text;
    clearTimeout(saidTimer);
    saidTimer = setTimeout(() => { said = ""; render(); }, 2500);
    render();
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(words() + " " + url());
      say(t("Link copied."));
    } catch {  // an in-app browser may refuse: show the link, selected, to copy by hand
      $("link").hidden = false;
      $("link").value = url();
      $("link").focus();
      $("link").select();
      say(t("Copy the link above"));
    }
  }
  $("copy-secret").addEventListener("click", copy);
  $("send").addEventListener("click", async () => {
    if (typeof navigator.share !== "function") return copy();
    try { await navigator.share({ text: words(), url: url() }); } catch (error) { if (error?.name !== "AbortError") await copy(); }
  });
  render();
  window.SECRET_EDITOR = { url, cells: () => cells };
})();
