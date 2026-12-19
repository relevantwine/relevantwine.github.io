"use strict";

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

function play(data) {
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

  document.querySelector("#date").textContent = data.prints > 0
    ? `${data.date} · Shared score ${data.prints} prints`
    : data.date;
  if (data.prints > 0) {
    document.querySelector("h1").textContent = `Can you match ${data.prints} prints?`;
  }
  board.style.setProperty("--size", size);

  for (let index = 0; index < picture.length; index += 1) {
    const cell = document.createElement("button");
    const [x, y] = points(index);
    cell.type = "button";
    cell.className = "cell";
    cell.dataset.index = index;
    cell.setAttribute("aria-label", `Row ${y + 1}, column ${x + 1}`);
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
    button.setAttribute("aria-label", `Stamp ${slot + 1}`);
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
      message = "Fit the entire stamp inside the blank squares.";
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
    install.hidden = solved;  // the result's install card takes over
    if (solved) {
      comparison.textContent = data.prints === 0
        ? `You finished in ${prints} prints. Challenge a friend!`
        : prints < data.prints
          ? `You beat the shared score: ${prints} to ${data.prints} prints!`
          : prints === data.prints
            ? `You matched the shared score: ${prints} prints!`
            : `You finished in ${prints} prints. The shared score was ${data.prints}.`;
    }
    const text = solved
      ? `Picture complete in ${prints} prints.`
      : message || (selected >= 0 ? "Place the marked tile on a blank square." : `${placements.length} of 3 stamps placed`);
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

  share.addEventListener("click", async () => {
    try {
      await navigator.share({
        title: `Brushy Blocks · Daily Print ${data.date}`,
        text: `I finished in ${prints} prints. Can you match me?`,
        url: challengeUrl().href,
      });
      shareStatus.textContent = "Share sheet opened.";
    } catch (error) {
      shareStatus.textContent = error?.name === "AbortError"
        ? "Share canceled."
        : "Sharing unavailable. You can copy the link instead.";
    }
  });

  copy.addEventListener("click", async () => {
    const url = challengeUrl();
    try {
      await navigator.clipboard.writeText(url.href);
      shareStatus.textContent = "Challenge link copied.";
    } catch {
      history.replaceState(null, "", url);
      shareStatus.textContent = "Copy the challenge link from your address bar.";
    }
  });

  render();
}

window.addEventListener("hashchange", () => location.reload());

try {
  const query = new URLSearchParams(location.search);
  const fragment = new URLSearchParams(location.hash.slice(1));
  play(decode(query.get("p") ?? fragment.get("p") ?? document.body.dataset.sample));
} catch (error) {
  document.querySelector("h1").textContent = "This challenge link couldn’t open.";
  document.querySelector("#instruction").textContent = "";
  document.querySelector(".paper").hidden = true;
  const sample = document.createElement("a");
  sample.href = location.pathname;
  sample.textContent = "Try an example puzzle";
  document.querySelector("header").append(sample);
}
