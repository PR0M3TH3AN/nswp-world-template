// packages/sdk/src/ui/theme.ts
var DEFAULT_THEME = { accent: "#ffb65c", ink: "#eef5fb", glass: "#0a1018", warn: "#ff7566", motion: true, scale: 1, wrist: "left" };
var UI_PRESETS = [
  { id: "lantern", label: "Lantern", accent: "#ffb65c" },
  { id: "ion", label: "Ion", accent: "#62d9ff" },
  { id: "verdant", label: "Verdant", accent: "#4fd08b" },
  { id: "rose", label: "Rose", accent: "#ff8fb1" },
  { id: "paper", label: "Paper", accent: "#f2f3f6" }
];
var KEY = "nswp:ui";
var HEX = /^#[0-9a-f]{6}$/i;
function cleanTheme(input) {
  const out = {};
  if (!input || typeof input !== "object") return out;
  const t = input;
  for (const k of ["accent", "ink", "glass", "warn"]) if (typeof t[k] === "string" && HEX.test(t[k])) out[k] = t[k].toLowerCase();
  if (typeof t.motion === "boolean") out.motion = t.motion;
  if (typeof t.scale === "number" && Number.isFinite(t.scale)) out.scale = Math.min(1.5, Math.max(0.85, t.scale));
  if (t.wrist === "left" || t.wrist === "right" || t.wrist === "off") out.wrist = t.wrist;
  return out;
}
function loadVisitorTheme() {
  try {
    return cleanTheme(JSON.parse(globalThis.localStorage?.getItem(KEY) ?? "{}"));
  } catch {
    return {};
  }
}
function saveVisitorTheme(theme) {
  try {
    globalThis.localStorage?.setItem(KEY, JSON.stringify(cleanTheme(theme)));
  } catch {
  }
}
function prefersStill() {
  try {
    return globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  } catch {
    return false;
  }
}
function resolveTheme(world = {}, visitor = loadVisitorTheme()) {
  return { ...DEFAULT_THEME, ...prefersStill() ? { motion: false } : {}, ...cleanTheme(world), ...cleanTheme(visitor) };
}
function rgb(hex) {
  const n = Number.parseInt(hex.slice(1), 16);
  return `${n >> 16 & 255}, ${n >> 8 & 255}, ${n & 255}`;
}
var LOOK_CONTRAST = { ink: 4.5, accent: 3, warn: 3 };
var channel = (v) => {
  const c = v / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};
var parts = (hex) => {
  const n = Number.parseInt(hex.slice(1), 16);
  return [n >> 16 & 255, n >> 8 & 255, n & 255];
};
var luminance = (hex) => {
  const [r, g, b] = parts(hex);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
};
function contrastRatio(a, b) {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}
function mixHex(a, b, t) {
  const p = parts(a);
  const q = parts(b);
  return `#${p.map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, "0")).join("")}`;
}
function readableOn(colour, glass, floor) {
  return readable(colour, glass, floor);
}
function readable(colour, glass, floor) {
  if (contrastRatio(colour, glass) >= floor) return colour;
  const away = contrastRatio("#ffffff", glass) >= contrastRatio("#000000", glass) ? "#ffffff" : "#000000";
  for (let t = 0.05; t < 1; t += 0.05) {
    const moved = mixHex(colour, away, t);
    if (contrastRatio(moved, glass) >= floor) return moved;
  }
  return away;
}
function coloursFromLook(word) {
  if (!word || typeof word !== "object") return null;
  const w = word;
  const said = {};
  for (const k of ["accent", "ink", "glass", "warn"]) {
    const v = w[k];
    if (typeof v !== "string" || !HEX.test(v)) return null;
    said[k] = v.toLowerCase();
  }
  const glass = said.glass;
  return { glass, ink: readable(said.ink, glass, LOOK_CONTRAST.ink), accent: readable(said.accent, glass, LOOK_CONTRAST.accent), warn: readable(said.warn, glass, LOOK_CONTRAST.warn) };
}

export {
  DEFAULT_THEME,
  UI_PRESETS,
  cleanTheme,
  loadVisitorTheme,
  saveVisitorTheme,
  resolveTheme,
  rgb,
  LOOK_CONTRAST,
  contrastRatio,
  mixHex,
  readableOn,
  coloursFromLook
};
