"use strict";

// French for a browser set to French (the game's own table is scripts/common/lang_fr.gd); the
// English text is the key, and {name} placeholders are filled in by t().
const french = (navigator.language || "").toLowerCase().startsWith("fr");
const FR = {
  "Can you fit all three?": "Les trois tiendront-ils ?",
  "Drag a stamp, or select it and tap a blank square.": "Glissez un tampon, ou touchez-le puis une case blanche.",
  "Undo last print": "Annuler le dernier",
  "Share your result": "Partager mon résultat",
  "Copy challenge link": "Copier le lien du défi",
  "Every line you clear paints a picture.": "Chaque ligne complétée peint une image.",
  "Brushy Blocks is a cozy block puzzle with 225 pixel pictures to reveal, a new Daily Print every day, and no timer.": "Brushy Blocks est un puzzle de blocs tout doux : 225 images en pixel art à révéler, une nouvelle Estampe du jour chaque jour, et pas de chrono.",
  "Get it on Google Play": "Disponible sur Google Play",
  "Get Brushy Blocks on Google Play": "Brushy Blocks sur Google Play",
  "Or paint a hidden picture in your browser": "Ou peignez une image cachée dans votre navigateur",
  "Hide your own picture for a friend": "Cachez votre propre image pour un ami",
  "{date} · Shared score {prints} prints": "{date} · Score partagé : {prints} tampons",
  "Can you match {prints} prints?": "Égalerez-vous ses {prints} tampons ?",
  "Row {row}, column {column}": "Ligne {row}, colonne {column}",
  "Stamp {number}": "Tampon {number}",
  "Fit the entire stamp inside the blank squares.": "Placez tout le tampon sur les cases blanches.",
  "Place the marked tile on a blank square.": "Posez la case marquée sur une case blanche.",
  "{placed} of 3 stamps placed": "{placed} sur 3 tampons posés",
  "Picture complete in {prints} prints.": "Image finie en {prints} tampons.",
  "You finished in {prints} prints. Challenge a friend!": "Fini en {prints} tampons. Défiez un ami !",
  "You beat the shared score: {prints} to {shared} prints!": "Score battu : {prints} tampons contre {shared} !",
  "You matched the shared score: {prints} prints!": "Score égalé : {prints} tampons !",
  "You finished in {prints} prints. The shared score was {shared}.": "Fini en {prints} tampons. Le score partagé était de {shared}.",
  "Brushy Blocks · Daily Print {date}": "Brushy Blocks · Estampe du jour {date}",
  "Share sheet opened.": "Menu de partage ouvert.",
  "Share canceled.": "Partage annulé.",
  "Sharing unavailable. You can copy the link instead.": "Partage indisponible. Copiez plutôt le lien.",
  "Challenge link copied.": "Lien du défi copié.",
  "Copy the challenge link from your address bar.": "Copiez le lien du défi depuis la barre d’adresse.",
  "This challenge link couldn’t open.": "Ce lien de défi ne s’ouvre pas.",
  "Try an example puzzle": "Essayer un exemple",
  "Today's print · {date}": "L’estampe du jour · {date}",
  "A new print tomorrow.": "Une nouvelle estampe demain.",
  "Brushy Blocks · {edition} {date}\n{squares}  I finished in {prints} prints. Can you match me?": "Brushy Blocks · {edition} {date}\n{squares}  Fini en {prints} tampons. Ferez-vous aussi bien ?",
  "Brushy Blocks · {edition} {date}": "Brushy Blocks · {edition} {date}",
  "Daily Print": "Estampe du jour",
  "Weekend Print": "Estampe du week-end",
  "{days} days in a row! A new print tomorrow.": "{days} jours d’affilée ! Une nouvelle estampe demain.",
};
function t(text, values = {}) {
  let out = french && FR[text] ? FR[text] : text;
  for (const [key, value] of Object.entries(values)) out = out.replaceAll(`{${key}}`, value);
  return out;
}
if (french) {
  document.documentElement.lang = "fr";
  for (const element of document.querySelectorAll("[data-i18n]")) element.textContent = t(element.textContent.trim());
}

const inks = ["#de684d", "#498c77", "#7774ad"];
const board = document.querySelector("#board");
const tray = document.querySelector("#tray");
const status = document.querySelector("#status");
const undo = document.querySelector("#undo");
const result = document.querySelector("#result");
const install = document.querySelector(".install");
const comparison = document.querySelector("#comparison");
const share = document.querySelector("#share");
const copy = document.querySelector("#copy");
const shareStatus = document.querySelector("#share-status");

function decode(payload) {
  if (!payload || !/^[A-Za-z0-9_-]{1,2048}$/.test(payload)) throw new Error("Invalid link");
  const data = JSON.parse(atob(payload.replace(/-/g, "+").replace(/_/g, "/")));
  const { size, palette, picture, holes, stamps, prints } = data;
  const area = size * size;
  const within = (value) => Number.isInteger(value) && value >= 0 && value < area;
  const tiles = (values) => Array.isArray(values) && values.every(within)
    && new Set(values).size === values.length;
  if (data.v !== 1 || !/^\d{4}-\d{2}-\d{2}$/.test(data.date)
      || !Number.isInteger(size) || size < 6 || size > 10
      || !Array.isArray(palette) || palette.length < 1 || palette.length > 26
      || !palette.every((color) => typeof color === "string" && /^[\da-f]{6}$/.test(color))
      || typeof picture !== "string" || picture.length !== area
      || [...picture].some((letter) => letter.charCodeAt(0) < 65 || letter.charCodeAt(0) >= 65 + palette.length)
      || !tiles(holes) || !Array.isArray(stamps) || stamps.length !== 3
      || !stamps.every((stamp) => tiles(stamp) && stamp.length >= 3 && stamp.length <= 5)
      || stamps.reduce((count, stamp) => count + stamp.length, 0) !== holes.length
      || !Number.isInteger(prints) || prints < 0 || prints > 10000) {
    throw new Error("Invalid puzzle");
  }
  return { v: 1, date: data.date, size, palette, picture, holes, stamps, prints };
}

// As the app's DailyPrint.is_weekend(): from 2026-12-07 UTC, Saturdays and Sundays are Weekend Prints.
function edition(date) {
  const day = Math.floor(Date.parse(date + "T00:00:00Z") / 86400000);
  return t(day >= 20794 && [2, 3].includes(((day % 7) + 7) % 7) ? "Weekend Print" : "Daily Print");
}

// Today's prints solved on this device (localStorage), for a streak: days in a row up to `date`.
function remember(date, prints) {
  let solved = {};
  try { solved = JSON.parse(localStorage.getItem("brushy-daily") || "{}"); } catch { /* private mode */ }
  solved[date] = Math.min(solved[date] ?? Infinity, prints);
  try { localStorage.setItem("brushy-daily", JSON.stringify(solved)); } catch { /* not kept */ }
  let days = 0;
  const day = new Date(date + "T00:00:00Z");
  while (solved[day.toISOString().slice(0, 10)] !== undefined) {
    days++;
    day.setUTCDate(day.getUTCDate() - 1);
  }
  return days;
}

function play(data, today = false) {
  const { size, palette, picture, holes, stamps } = data;
  const points = (index) => [index % size, Math.floor(index / size)];
  const blank = new Set(holes);
  const shapes = stamps.map((shape) => shape.map(points));
  const placements = [];
  let selected = -1;
  let prints = 0;
  let drag = null;
  let floating = null;
  let message = "";
  const cells = [];
  const buttons = [];

  share.hidden = typeof navigator.share !== "function";

  document.querySelector("#date").textContent = today ? t("Today's print · {date}", { date: data.date }) : data.prints > 0
    ? t("{date} · Shared score {prints} prints", { date: data.date, prints: data.prints })
    : data.date;
  if (data.prints > 0) {
    document.querySelector("h1").textContent = t("Can you match {prints} prints?", { prints: data.prints });
  }
  board.style.setProperty("--size", size);

  for (let index = 0; index < picture.length; index += 1) {
    const cell = document.createElement("button");
    const [x, y] = points(index);
    cell.type = "button";
    cell.className = "cell";
    cell.dataset.index = index;
    cell.setAttribute("aria-label", t("Row {row}, column {column}", { row: y + 1, column: x + 1 }));
    cell.style.setProperty("--paint", "#" + palette[picture.charCodeAt(index) - 65]);
    cell.addEventListener("click", (event) => {
      if (!place(index) || event.detail !== 0) return;
      const next = buttons.find((button) => !button.disabled) ?? share;
      next.focus();
    });
    board.append(cell);
    cells.push(cell);
  }

  for (const [slot, shape] of shapes.entries()) {
    const button = document.createElement("button");
    button.className = "stamp";
    button.type = "button";
    button.setAttribute("aria-label", t("Stamp {number}", { number: slot + 1 }));
    button.style.setProperty("--ink", inks[slot]);
    const graphic = document.createElement("span");
    graphic.className = "shape";
    for (const [i, [x, y]] of shape.entries()) {
      const tile = document.createElement("span");
      tile.className = i === 0 ? "tile anchor" : "tile";
      tile.style.gridArea = `${y + 1} / ${x + 1}`;
      graphic.append(tile);
    }
    button.append(graphic);
    button.addEventListener("click", (event) => {
      if (event.detail === 0) {
        choose(slot);
        cells.find((cell) => !cell.disabled)?.focus();
      }
    });
    button.addEventListener("pointerdown", (event) => {
      if (!event.isPrimary || event.button !== 0) return;
      const tiles = [...graphic.children];
      let grip = 0;
      let distance = Infinity;
      for (const [i, tile] of tiles.entries()) {
        const bounds = tile.getBoundingClientRect();
        const dx = event.clientX - (bounds.left + bounds.width / 2);
        const dy = event.clientY - (bounds.top + bounds.height / 2);
        if (dx * dx + dy * dy < distance) {
          distance = dx * dx + dy * dy;
          grip = i;
        }
      }
      const bounds = tiles[grip].getBoundingClientRect();
      drag = {
        id: event.pointerId, x: event.clientX, y: event.clientY, moved: false,
        grip: shape[grip],
        fractionX: Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width)),
        fractionY: Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height)),
      };
      choose(slot);
      button.setPointerCapture(event.pointerId);
    });
    button.addEventListener("pointermove", (event) => {
      if (drag?.id !== event.pointerId) return;
      drag.moved ||= Math.hypot(event.clientX - drag.x, event.clientY - drag.y) > 8;
      if (drag.moved) {
        showFloating(graphic, slot, event);
        render(targetAt(event), drag.grip);
      }
    });
    button.addEventListener("pointerup", (event) => {
      if (drag?.id !== event.pointerId) return;
      const target = targetAt(event);
      const moved = drag.moved;
      const grip = drag.grip;
      drag = null;
      hideFloating();
      if (moved && target >= 0) place(target, grip);
      else render();
    });
    button.addEventListener("lostpointercapture", () => {
      drag = null;
      hideFloating();
      render();
    });
    tray.append(button);
    buttons.push(button);
  }

  function targetAt(event) {
    const target = document.elementFromPoint(event.clientX, event.clientY);
    return target?.matches(".cell") ? Number(target.dataset.index) : -1;
  }

  function showFloating(graphic, slot, event) {
    if (!floating) {
      floating = graphic.cloneNode(true);
      floating.classList.add("floating-stamp");
      floating.style.setProperty("--ink", inks[slot]);
      document.body.append(floating);
    }
    const cell = cells[0].getBoundingClientRect();
    const right = cells[1].getBoundingClientRect();
    const below = cells[size].getBoundingClientRect();
    floating.style.setProperty("--cell-width", `${cell.width}px`);
    floating.style.setProperty("--cell-height", `${cell.height}px`);
    floating.style.left = `${event.clientX - drag.grip[0] * (right.left - cell.left) - drag.fractionX * cell.width}px`;
    floating.style.top = `${event.clientY - drag.grip[1] * (below.top - cell.top) - drag.fractionY * cell.height}px`;
  }

  function hideFloating() {
    floating?.remove();
    floating = null;
  }

  function choose(slot) {
    selected = slot;
    message = "";
    render();
  }

  function fittingTiles(index, mark = shapes[selected]?.[0]) {
    if (selected < 0 || index < 0) return [];
    const [x, y] = points(index);
    const [markX, markY] = mark;
    const occupied = new Set(placements.flatMap(({ tiles }) => tiles));
    const tiles = [];
    for (const [dx, dy] of shapes[selected]) {
      const ix = x + dx - markX;
      const iy = y + dy - markY;
      const tile = iy * size + ix;
      if (ix < 0 || ix >= size || iy < 0 || iy >= size || !blank.has(tile) || occupied.has(tile)) return [];
      tiles.push(tile);
    }
    return tiles;
  }

  function place(index, mark) {
    if (selected < 0) return false;
    const tiles = fittingTiles(index, mark);
    if (tiles.length) {
      placements.push({ slot: selected, tiles });
      selected = -1;
      prints += 1;
      message = "";
    } else {
      message = t("Fit the entire stamp inside the blank squares.");
    }
    render();
    return tiles.length > 0;
  }

  function render(target = -1, mark) {
    const solved = placements.length === 3;
    const covered = new Set(placements.flatMap(({ tiles }) => tiles));
    const preview = new Set(fittingTiles(target, mark));
    for (const [index, cell] of cells.entries()) {
      const available = blank.has(index) && !covered.has(index);
      cell.disabled = !available;
      cell.classList.toggle("blank", available);
      cell.classList.toggle("painted", solved || covered.has(index));
      cell.classList.toggle("preview", preview.has(index));
      if (preview.has(index)) cell.style.setProperty("--ghost", inks[selected]);
    }
    for (const [slot, button] of buttons.entries()) {
      button.disabled = placements.some((placement) => placement.slot === slot);
      button.setAttribute("aria-pressed", String(selected === slot));
    }
    undo.disabled = !placements.length || solved;
    result.hidden = !solved;
    document.querySelector("#tomorrow").hidden = !today;
    install.hidden = solved;  // the result's install card takes over
    if (solved) {
      const scores = { prints, shared: data.prints };
      if (today) {
        const days = remember(data.date, prints);
        document.querySelector("#tomorrow").textContent = days >= 2
          ? t("{days} days in a row! A new print tomorrow.", { days }) : t("A new print tomorrow.");
      }
      comparison.textContent = data.prints === 0
        ? t("You finished in {prints} prints. Challenge a friend!", scores)
        : prints < data.prints
          ? t("You beat the shared score: {prints} to {shared} prints!", scores)
          : prints === data.prints
            ? t("You matched the shared score: {prints} prints!", scores)
            : t("You finished in {prints} prints. The shared score was {shared}.", scores);
    }
    const text = solved
      ? t("Picture complete in {prints} prints.", { prints })
      : message || (selected >= 0 ? t("Place the marked tile on a blank square.") : t("{placed} of 3 stamps placed", { placed: placements.length }));
    if (status.textContent !== text) status.textContent = text;
  }

  undo.addEventListener("click", () => {
    if (!placements.length || placements.length === 3) return;
    selected = placements.pop().slot;
    message = "";
    render();
    buttons[selected].focus();
  });

  function challengeUrl() {
    const url = new URL(location.href);
    const encoded = btoa(JSON.stringify({ ...data, prints })).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    url.searchParams.set("p", encoded);
    url.hash = "";
    return url;
  }

  // As the app's result: the stamps in the order they went down, then the score.
  function resultText() {
    const squares = placements.map(({ slot }) => ["🟧", "🟩", "🟪"][slot]).join("");
    return t("Brushy Blocks · {edition} {date}\n{squares}  I finished in {prints} prints. Can you match me?",
      { edition: edition(data.date), date: data.date, squares, prints });
  }

  share.addEventListener("click", async () => {
    try {
      await navigator.share({
        title: t("Brushy Blocks · {edition} {date}", { edition: edition(data.date), date: data.date }),
        text: resultText(),
        url: challengeUrl().href,
      });
      shareStatus.textContent = t("Share sheet opened.");
    } catch (error) {
      shareStatus.textContent = error?.name === "AbortError"
        ? t("Share canceled.")
        : t("Sharing unavailable. You can copy the link instead.");
    }
  });

  copy.addEventListener("click", async () => {
    const url = challengeUrl();
    try {
      await navigator.clipboard.writeText(resultText() + "\n" + url.href);
      shareStatus.textContent = t("Challenge link copied.");
    } catch {
      history.replaceState(null, "", url);
      shareStatus.textContent = t("Copy the challenge link from your address bar.");
    }
  });

  render();
}

window.addEventListener("hashchange", () => location.reload());

try {
  const query = new URLSearchParams(location.search);
  const fragment = new URLSearchParams(location.hash.slice(1));
  // A shared link plays what was shared; without one, today's print (UTC, as in the app).
  const shared = query.get("p") ?? fragment.get("p");
  const todays = window.DAILY?.[new Date().toISOString().slice(0, 10)];
  play(decode(shared ?? todays ?? document.body.dataset.sample), !shared && !!todays);
} catch (error) {
  document.querySelector("h1").textContent = t("This challenge link couldn’t open.");
  document.querySelector("#instruction").textContent = "";
  document.querySelector(".paper").hidden = true;
  const sample = document.createElement("a");
  sample.href = location.pathname;
  sample.textContent = t("Try an example puzzle");
  document.querySelector("header").append(sample);
}
