import { CATEGORIES } from "./data.js";

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

const ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ESC[c]);

const TIER_TITLES = { 3: "Headliners", 2: "Genre & Fan Favourites", 1: "Deep Cuts", 0: "Just for Fun" };

// Categories grouped by their current point value, highest first (point values can be edited by the host).
// The highest-value group is always "The Big One".
export function tiers() {
  const values = [...new Set(CATEGORIES.map((c) => c.points))].sort((a, b) => b - a);
  return values.map((points, i) => ({
    points,
    title: i === 0 && points > 0 ? "The Big One" : TIER_TITLES[points] || `Worth ${points} Points`,
    cats: CATEGORIES.filter((c) => c.points === points),
  }));
}

// 0 = highest-value group, 1 = next… (drives badge colour, so the top group is always gold)
export function tierRank(points) {
  return [...new Set(CATEGORIES.map((c) => c.points))].sort((a, b) => b - a).indexOf(points);
}

export function fmtLock(ms) {
  return new Date(ms).toLocaleString(undefined, {
    weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit",
  });
}

export function countdown(ms) {
  let s = Math.max(0, Math.floor(ms / 1000));
  const d = Math.floor(s / 86400); s -= d * 86400;
  const h = Math.floor(s / 3600); s -= h * 3600;
  const m = Math.floor(s / 60); s -= m * 60;
  if (d) return `${d}d ${h}h`;
  if (h) return `${h}h ${m}m`;
  return `${m}m ${String(s).padStart(2, "0")}s`;
}

// "open" → picks editable; "live" → locked, awards in progress; "final" → every category awarded
export function phase(config, results) {
  if (Date.now() < config.lockAt) return "open";
  return CATEGORIES.every((c) => results[c.id]) ? "final" : "live";
}

export function demoBanner(store) {
  if (store.mode !== "demo" && store.mode !== "preview") return;
  const b = document.createElement("div");
  b.className = "demo-banner";
  b.innerHTML = store.mode === "preview"
    ? `<strong>Preview</strong> — fake players and results, nothing is saved. <span id="pv-status"></span>
       <button type="button" id="pv-next">Next award</button>
       <button type="button" id="pv-pause">Pause</button>
       <a href="${esc(location.pathname)}?preview">Restart</a>
       <a href="${esc(location.pathname)}">Exit preview</a>`
    : `<strong>Demo mode</strong> — data lives in this browser only. Add your Firebase config in <code>js/config.js</code> to go live.`;
  document.body.prepend(b);
}

// Re-render on an interval (for countdowns); returns stop fn
export function tick(fn, ms = 1000) {
  fn();
  const t = setInterval(fn, ms);
  return () => clearInterval(t);
}
