import {
  DEFAULT_THEME,
  loadVisitorTheme
} from "./shared-MHG6CCPB.js";
import {
  holdFullscreen
} from "./shared-7TP2W7YE.js";

// packages/sdk/src/ui/headset.ts
var grants = (() => {
  const early = globalThis.nswpGranted;
  return typeof early === "number" && Number.isInteger(early) && early > 0 ? early : 0;
})();
var waitingForGrant = /* @__PURE__ */ new Set();
try {
  if (typeof navigator !== "undefined" && navigator.xr && !/WebXRViewer\//i.test(navigator.userAgent)) {
    navigator.xr.addEventListener("sessiongranted", () => {
      const again = grants > 0;
      grants++;
      for (const fn of [...waitingForGrant]) fn(again);
    });
  }
} catch {
}
function whenSessionGranted(fn) {
  waitingForGrant.add(fn);
  if (grants > 0) fn(false);
  return () => void waitingForGrant.delete(fn);
}
var NOT_A_PRESS = /* @__PURE__ */ new Set(["Tab", "Shift", "Control", "Alt", "Meta", "CapsLock", "ContextMenu"]);
var TRYING_MS = 2e3;
var GIVE_UP_MS = 12e3;
function offerHeadset(title, enter, stay, opts = {}) {
  const asked2 = opts.asked === true;
  const back = opts.back === true;
  const opening = opts.open === true;
  let waiting = !!opts.waiting;
  const scrim = document.createElement("div");
  scrim.id = "nswp-enter";
  scrim.setAttribute("role", "dialog");
  scrim.setAttribute("aria-label", asked2 ? `Launch VR in ${title}` : `You've arrived at ${title}`);
  Object.assign(scrim.style, { position: "fixed", inset: "0", zIndex: "50", display: "grid", placeContent: "center", justifyItems: "center", gap: "18px", padding: "24px", background: "rgba(4, 7, 11, 0.62)", textAlign: "center", cursor: "pointer" });
  const heading = document.createElement("p");
  heading.textContent = title;
  Object.assign(heading.style, { margin: "0", font: "700 clamp(28px, 6vw, 56px)/1.1 system-ui, sans-serif", color: "#eef5fb" });
  const go = document.createElement("button");
  go.type = "button";
  go.id = "nswp-enter-vr";
  go.textContent = opening ? "Open BitLogin" : back ? "Back into VR" : "Launch";
  Object.assign(go.style, { font: "700 clamp(24px, 5vw, 40px)/1 system-ui, sans-serif", minWidth: "min(78vw, 520px)", minHeight: "120px", padding: "0 32px", border: "0", borderRadius: "18px", background: "#eef5fb", color: "#04070b", cursor: "pointer" });
  const hint = document.createElement("p");
  hint.id = "nswp-enter-hint";
  hint.setAttribute("aria-live", "polite");
  const ready = opening ? "Press anywhere to open BitLogin, then come back here." : back ? "Press anywhere, with anything, to go back into VR." : asked2 ? "Press anywhere, with anything, to start VR." : "Press anywhere, with anything, to go back in.";
  hint.textContent = waiting ? "BitLogin is asking." : ready;
  Object.assign(hint.style, { margin: "0", font: "500 clamp(18px, 3vw, 24px)/1.3 system-ui, sans-serif", color: "#eef5fb" });
  const flat = document.createElement("button");
  flat.type = "button";
  flat.id = "nswp-enter-flat";
  flat.textContent = "Look around on this screen";
  Object.assign(flat.style, { font: "500 18px/1 system-ui, sans-serif", padding: "14px 20px", border: "0", background: "none", color: "#eef5fb", textDecoration: "underline", cursor: "pointer" });
  scrim.append(heading, go, hint, flat);
  let tried = -Infinity;
  let up = true;
  let gaveUp;
  const presses = ["pointerup", "touchend", "keydown"];
  const onPress = (e) => {
    if (!up || waiting) return;
    const key = e.key;
    if (e.type === "keydown") {
      if (key === "Escape") return void stay();
      if (NOT_A_PRESS.has(key) || e.repeat) return;
    }
    const at = e.target instanceof Element ? e.target : null;
    const onStay = !!at && flat.contains(at);
    if (onStay && (e.type !== "keydown" || key === "Enter" || key === " ")) return;
    if (at && !scrim.contains(at) && at !== document.body && at !== document.documentElement && !(at instanceof HTMLCanvasElement)) return;
    const now = performance.now();
    if (now - tried < TRYING_MS) return;
    tried = now;
    hint.textContent = opening ? "Opening BitLogin\u2026" : "Starting VR\u2026";
    clearTimeout(gaveUp);
    gaveUp = setTimeout(failed, GIVE_UP_MS);
    enter();
  };
  const failed = () => {
    clearTimeout(gaveUp);
    if (!up) return;
    tried = -Infinity;
    hint.textContent = opening ? "Your browser held BitLogin's window back. Allow windows for this site." : "That press didn't start VR. Press again, anywhere.";
  };
  flat.addEventListener("click", stay);
  const dim = (on) => {
    go.disabled = on;
    scrim.style.opacity = on ? "0.55" : "1";
    hint.textContent = on ? "BitLogin is asking." : ready;
  };
  if (opts.waiting) {
    dim(true);
    void opts.waiting.then(() => {
      waiting = false;
      if (up) dim(false);
    });
  }
  for (const type of presses) addEventListener(type, onPress, true);
  holdFullscreen(true);
  document.body.append(scrim);
  go.focus();
  return {
    remove() {
      if (!up) return;
      up = false;
      clearTimeout(gaveUp);
      for (const type of presses) removeEventListener(type, onPress, true);
      holdFullscreen(false);
      scrim.remove();
    },
    failed
  };
}

// packages/sdk/src/hyperspace.ts
var HYPERSPACE = {
  /** The pattern's time for each second of the day's: streaks pass at 4 to 5 metres a second, about half as fast as in the main door. */
  pace: 0.5,
  /** The pattern's time starts again at 0 here, for the shader's precision (each 68 minutes, a single step). */
  loop: 2048,
  /** The streaks' own blue: the main door's (`MAIN_DOOR_HYPERSPACE`, gate-size.ts; a test holds them the same). */
  blue: "#5aa8ff",
  /** Walls of streaks drawn in a headset. */
  layers: 2,
  /** The pattern's own ground, as sRGB: drawn plain until its program is ready, so that nothing goes dark. */
  ground: [30, 64, 100],
  /** The most a drawing's own clock may be from the day's before it goes there at once: after a pause, say. */
  slack: 0.05
};
var hyperspaceTime = (ms) => ms / 1e3 * HYPERSPACE.pace % HYPERSPACE.loop;
function hyperspaceClock(day = Date.now) {
  let at = NaN;
  return (seconds, moving) => {
    if (!moving) return at = NaN, 0;
    const now = hyperspaceTime(day());
    const own = at + Math.max(0, seconds) * HYPERSPACE.pace;
    const off = now - own;
    return at = Math.abs(off) < HYPERSPACE.slack ? own + off * 0.05 : now;
  };
}
var hyperspaceField = `
      float hash(float n){ return fract(sin(n * 12.9898) * 43758.5453); }
      vec3 hyperspace(vec3 D, vec2 o, float axial, bool surrounding){
        float into = abs(D.z) + 1e-4;
        vec2 dxy = D.xy;
        vec3 c = uBlue * 0.05;
        float a = dot(dxy, dxy) + 1e-6;
        for (int i = 0; i < 3; i++) {
          if (float(i) >= uLayers) break;
          float fi = float(i);
          float R = 1.5 + fi * 0.75;
          float b = dot(o, dxy);
          float cc = dot(o, o) - R * R;
          float t = (-b + sqrt(max(b * b - a * cc, 0.0))) / a;
          vec2 q = o + dxy * t;
          // Signed distance keeps the same particles continuous through the side view.
          float w = surrounding ? axial + t * D.z : t * into;
          float ang = atan(q.y, q.x) / 6.2831853 + 0.5;
          float N = 70.0 + fi * 40.0;
          float cell = floor(ang * N);
          float h = hash(cell + fi * 101.0);
          float across = abs(fract(ang * N) - 0.5);
          float line = 1.0 - smoothstep(0.0, 0.18, across);
          float seg = fract(w * (0.07 + 0.05 * h) + uTime * (0.55 + 0.6 * h) + h * 9.0);
          float streak = (1.0 - smoothstep(0.0, 0.42, seg)) * smoothstep(0.0, 0.03, seg) * step(0.35, h);
          float fade = exp(-abs(w) * 0.045);
          if (!surrounding) fade *= smoothstep(0.0, 1.2, w);
          vec3 tint = mix(uBlue * 1.25, vec3(0.85, 0.94, 1.0), streak * streak * 0.6 + 0.1 * h);
          c += tint * line * streak * fade * (1.1 - fi * 0.22);
          // Diffuse blue light only. No opaque surface at the particle radii.
          c += uBlue * 0.05 * fade * (1.0 - fi * 0.3);
        }
        // Far away, down the axis: a dark heart with a few still stars.
        float far = 1.0 - smoothstep(0.0, 0.35, length(dxy) / into);
        vec2 sp = D.xy / into * 45.0;
        vec2 sc = floor(sp);
        float star = step(0.9, hash(sc.x + sc.y * 57.0)) * (1.0 - smoothstep(0.0, 0.12, length(fract(sp) - 0.5)));
        c = mix(c, vec3(0.0, 0.005, 0.02) + star * vec3(0.55, 0.7, 1.0) * 0.5, far * 0.85);
        return c;
      }`;

// packages/sdk/src/stars.ts
var VERTEX = `#version 300 es
in vec2 corner;
uniform mat4 proj, view;
out vec3 ray;
void main() {
  ray = (inverse(proj) * vec4(corner, -1.0, 1.0)).xyz * mat3(view);
  gl_Position = vec4(corner, 0.0, 1.0);
}`;
var FRAGMENT = `#version 300 es
precision highp float;
in vec3 ray;
uniform vec3 front, eye, uBlue;
uniform float uTime, uLayers, opening;
out vec4 colour;
${hyperspaceField}
void main() {
  vec3 v = normalize(ray);
  vec3 right = vec3(-front.z, 0.0, front.x);
  vec3 D = vec3(dot(v, right), v.y, dot(v, front));
  float alpha = 1.0;
  if (opening > 0.0) alpha = smoothstep(-min(0.16, 0.3 * opening), 0.0, 1.0 - D.z - 2.16 * opening * opening);
  vec3 c = hyperspace(D, vec2(dot(eye, right), eye.y), dot(eye, front), true);
  c = mix(c * 12.92, 1.055 * pow(max(c, vec3(0.0)), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
  colour = vec4(c * alpha, alpha);
}`;
var NAMES = ["proj", "view", "front", "eye", "uBlue", "uTime", "uLayers", "opening"];
var linear = (hex) => [1, 3, 5].map((i) => {
  const v = parseInt(hex.slice(i, i + 2), 16) / 255;
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
});
function createStars(gl, o = {}) {
  if (!gl || gl.isContextLost()) return null;
  const parallel = gl.getExtension("KHR_parallel_shader_compile");
  const program = gl.createProgram();
  const shape = gl.createVertexArray();
  const corners = gl.createBuffer();
  for (const [type, src] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.bindAttribLocation(program, 0, "corner");
  gl.linkProgram(program);
  gl.bindVertexArray(shape);
  gl.bindBuffer(gl.ARRAY_BUFFER, corners);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);
  const blue = linear(HYPERSPACE.blue);
  const [r, g, b] = HYPERSPACE.ground.map((v) => v / 255);
  let at = null;
  let done = false;
  return {
    draw(views, { time, front: front2 = [0, -1], open = 0 }) {
      if (done || gl.isContextLost()) return "lost";
      if (!at && (!parallel || gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR))) {
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return "lost";
        at = Object.fromEntries(NAMES.map((n) => [n, gl.getUniformLocation(program, n)]));
      }
      const alpha = open > 0 ? 0 : 1;
      gl.clearColor(r * alpha, g * alpha, b * alpha, alpha);
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (!at) return "ground";
      gl.useProgram(program);
      gl.bindVertexArray(shape);
      gl.uniform3f(at.front, front2[0], 0, front2[1]);
      gl.uniform3f(at.uBlue, blue[0], blue[1], blue[2]);
      gl.uniform1f(at.uTime, time);
      gl.uniform1f(at.uLayers, o.layers ?? HYPERSPACE.layers);
      gl.uniform1f(at.opening, Math.min(1, Math.max(0, open)));
      for (const v of views) {
        gl.viewport(v.x, v.y, v.width, v.height);
        gl.uniformMatrix4fv(at.proj, false, v.proj);
        gl.uniformMatrix4fv(at.view, false, v.view);
        gl.uniform3f(at.eye, v.eye?.[0] ?? 0, v.eye?.[1] ?? 0, v.eye?.[2] ?? 0);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
      gl.bindVertexArray(null);
      return "stars";
    },
    dispose() {
      if (done) return;
      done = true;
      gl.deleteProgram(program);
      gl.deleteBuffer(corners);
      gl.deleteVertexArray(shape);
    }
  };
}

// packages/sdk/src/wrap-whole.ts
function wrapWhole(measure, text, f, width) {
  const out = [];
  const fits = (s) => measure(s, f) <= width + 0.01;
  const breakWord = (word) => {
    const parts = [];
    let rest = word;
    while (rest && !fits(rest)) {
      let n = 1;
      while (n < rest.length && fits(rest.slice(0, n + 1))) n++;
      const soft = Math.max(...["/", ".", "?", "&", "="].map((c) => rest.slice(0, n).lastIndexOf(c)));
      let cut = soft > 0 && soft + 1 < n ? soft + 1 : n;
      while (cut > 1 && rest[cut - 1] === "-") cut--;
      if (rest[cut - 1] === "-") cut = n;
      parts.push(rest.slice(0, cut));
      rest = rest.slice(cut);
    }
    if (rest) parts.push(rest);
    return parts;
  };
  for (const para of String(text).split("\n")) {
    let line = "";
    for (const word of para.split(/ +/)) {
      const next = line ? `${line} ${word}` : word;
      if (fits(next)) {
        line = next;
        continue;
      }
      if (line) out.push(line);
      const pieces = breakWord(word);
      line = pieces.pop() ?? "";
      out.push(...pieces);
    }
    out.push(line);
  }
  return out;
}

// packages/sdk/src/crossing-sign.ts
var CROSSING_SIGN = {
  away: 2.5,
  below: 0.45,
  wide: 0.82,
  px: 1024,
  across: 916,
  pad: 54,
  under: 62,
  least: 450,
  most: 1100,
  title: [64, 56, 50],
  address: [56, 50, 44],
  ground: "#101e34",
  edge: "#6784a5",
  soft: "#b2c7df",
  corner: 66,
  line: 4
};
var HOME_ROW = { label: "Go home", short: "Home" };
var unableToOpen = (homeRow) => ["Unable to open this place", "", homeRow ? `Press ${homeRow} on your menu` : "Use Back to return"];
var fontOf = (px, bold) => `${bold ? "600 " : ""}${px}px ui-sans-serif, system-ui, "Segoe UI", Roboto, "Helvetica Neue", sans-serif`;
function layCrossingSign(measure, lines, foot = 0) {
  const S = CROSSING_SIGN;
  const [title = "", address = "", note = ""] = lines;
  const rowsOf = (text, sizes, bold) => {
    if (!text) return [];
    const px = sizes.find((v) => measure(text, fontOf(v, bold)) <= S.across) ?? sizes[sizes.length - 1];
    return wrapWhole(measure, text, fontOf(px, bold), S.across).map((t) => ({ text: t, px, bold, soft: !bold }));
  };
  const room = S.most - S.pad - S.under - foot;
  const high = (rs) => rs.reduce((h, r) => h + r.px, 0);
  const own = [...rowsOf(title, S.title, true), ...rowsOf(address, S.address, false)];
  const all = [...own, ...rowsOf(note, S.address, false)];
  const rows = high(all) * 1.25 <= room ? all : own;
  const step = Math.min(1.25, room / Math.max(1, high(rows)));
  let y = S.pad;
  return {
    rows: rows.map((r) => {
      const at = y + r.px * step / 2;
      y += r.px * step;
      return { ...r, y: at };
    }),
    tall: Math.max(S.least, Math.min(S.most, Math.ceil(y + foot + S.under))),
    end: y
  };
}
function crossingGround(g, w, h) {
  const S = CROSSING_SIGN;
  g.beginPath();
  g.roundRect(S.line / 2, S.line / 2, w - S.line, h - S.line, S.corner);
  g.fillStyle = S.ground;
  g.fill();
  g.lineWidth = S.line;
  g.strokeStyle = S.edge;
  g.stroke();
}
function drawCrossingSign(lines, ink, foot = 0) {
  const S = CROSSING_SIGN;
  const canvas = document.createElement("canvas");
  const g = canvas.getContext("2d");
  const measure = (t, f) => {
    if (!g) return 0;
    g.font = f;
    return g.measureText(t).width;
  };
  const { rows, tall, end } = layCrossingSign(measure, lines, foot);
  canvas.width = S.px;
  canvas.height = tall;
  if (g) {
    crossingGround(g, S.px, tall);
    g.textAlign = "center";
    g.textBaseline = "middle";
    for (const r of rows) {
      g.font = fontOf(r.px, r.bold);
      g.fillStyle = r.soft ? S.soft : ink;
      g.fillText(r.text, S.px / 2, r.y);
    }
  }
  return { canvas, tall: tall * S.wide / S.px, end };
}

// packages/sdk/src/reduced-motion.ts
var reducedMotionQuery = null;
function prefersReducedMotion() {
  try {
    if (typeof matchMedia !== "function") return false;
    if (reducedMotionQuery?.from !== matchMedia) reducedMotionQuery = { from: matchMedia, query: matchMedia("(prefers-reduced-motion: reduce)") };
    return reducedMotionQuery.query.matches;
  } catch {
    return false;
  }
}

// packages/sdk/src/arrive.ts
var ARRIVE_SESSION_INIT = { optionalFeatures: ["local-floor", "hand-tracking"] };
var added = /* @__PURE__ */ new Set();
function sessionFeatures(...names) {
  for (const name of names) if (typeof name === "string" && name) added.add(name);
}
function sessionInit() {
  const own = ARRIVE_SESSION_INIT.optionalFeatures ?? [];
  return { ...ARRIVE_SESSION_INIT, optionalFeatures: [.../* @__PURE__ */ new Set([...own, ...added])] };
}
var ARRIVE_CARD = { wide: 1.2, tall: 0.3, ahead: 2, px: [1024, 256] };
var ended = /* @__PURE__ */ new WeakSet();
var wanted = false;
var asked = null;
var taken = false;
var holding = null;
var asking = false;
var times = { called: null, asked: null, given: null, taken: null, why: null };
var granted = false;
var ARRIVAL_CHARS = 16 * 1024;
var came = (() => {
  const no = { immersive: false };
  try {
    if (typeof location === "undefined" || typeof location.hash !== "string") return no;
    const value = new URLSearchParams(location.hash.slice(1)).get("nswp");
    if (!value || value.length > ARRIVAL_CHARS) return no;
    const bytes = Uint8Array.from(atob(value.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
    const json = JSON.parse(new TextDecoder().decode(bytes));
    if (typeof json?.v !== "string" || !json.v.startsWith("nswp/arrival/")) return no;
    const motion = json.settings?.motion;
    return { immersive: json.immersive === true, ...typeof motion === "boolean" ? { motion } : {} };
  } catch {
    return no;
  }
})();
function arriveImmersive(o = {}) {
  if (o.features) sessionFeatures(...o.features);
  if (wanted) return;
  wanted = true;
  times.called = performance.now();
  const xr = typeof navigator !== "undefined" ? navigator.xr : void 0;
  if (!xr) return;
  const ask = (why) => {
    times.asked = performance.now();
    times.why = why;
    asking = true;
    asked = xr.requestSession("immersive-vr", sessionInit()).then(
      (session) => {
        times.given = performance.now();
        asking = false;
        session.addEventListener("end", () => {
          holding?.stop();
          holding = null;
          front = null;
        });
        if (!taken) holding = holdArrival(session, o.title || (typeof document !== "undefined" ? document.title : "") || location.hostname, o.accent, o.style === "wormhole", o.motion);
        return session;
      },
      () => {
        asking = false;
        if (why === "arrival" && !taken) {
          asked = null;
          times.asked = times.why = null;
          if (granted) ask("grant");
        }
        return null;
      }
    );
  };
  whenSessionGranted((again) => {
    if (again) return;
    granted = true;
    if (!asked && !taken) ask("grant");
  });
  if (!asked && (came.immersive || o.immersive === true)) ask("arrival");
}
var headsetComing = () => !!asked;
function takeArrival() {
  if (!asked || taken) return null;
  taken = true;
  return asked.then((session) => {
    times.taken = performance.now();
    return session && !ended.has(session) ? session : null;
  });
}
function sayInputSources(session, heard = []) {
  const known = new Set(heard);
  const added2 = [...session.inputSources ?? []].filter((s) => !known.has(s));
  if (!added2.length) return;
  const Change = globalThis.XRInputSourcesChangeEvent;
  const plain = () => Object.assign(new Event("inputsourceschange"), { session, added: added2, removed: [] });
  let event;
  try {
    event = Change ? new Change("inputsourceschange", { session, added: added2, removed: [] }) : plain();
  } catch {
    event = plain();
  }
  session.dispatchEvent(event);
}
var STARS_TURN = { afterMs: 90, waitMs: 100, againMs: 20 };
var turnAt = -STARS_TURN.afterMs;
var turnMissed = false;
var turnWaiting = [];
var turnPort = null;
var turnNext = null;
var turnFrames = 0;
var turnDrawn = () => {
  turnMissed = false;
  turnFrames++;
  if (!turnWaiting.length) return;
  const next = () => {
    if (starsHeld()) turnWaiting.shift()?.();
    else for (const go of turnWaiting.splice(0)) go();
  };
  const tasks = globalThis.scheduler;
  if (typeof tasks?.postTask === "function") return void tasks.postTask(next, { priority: "user-blocking" });
  if (!turnPort) {
    const channel = new MessageChannel();
    channel.port1.onmessage = () => turnNext?.();
    turnPort = channel.port2;
  }
  turnNext = next;
  turnPort.postMessage(0);
};
var starsHeld = () => holding !== null || asking;
function pauseForStars() {
  if (!starsHeld() || performance.now() - turnAt < STARS_TURN.afterMs) return Promise.resolve();
  if (!holding) {
    return new Promise((done) => {
      turnWaiting.push(() => {
        turnAt = performance.now();
        done();
      });
      turnDrawn();
    });
  }
  return new Promise((done) => {
    let gone = false;
    const before = turnFrames;
    const go = () => {
      if (gone) return;
      gone = true;
      clearTimeout(late);
      turnAt = performance.now();
      done();
    };
    const late = setTimeout(() => {
      turnMissed = turnFrames === before;
      const at = turnWaiting.indexOf(go);
      if (at >= 0) turnWaiting.splice(at, 1);
      go();
    }, turnMissed ? STARS_TURN.againMs : STARS_TURN.waitMs);
    turnWaiting.push(go);
  });
}
function arrivalTimes() {
  return { ...times };
}
var front = null;
function heldFront() {
  const was = front;
  front = null;
  return was;
}
function holdArrival(session, title, own, tunnel = false, motion) {
  session.addEventListener("end", () => ended.add(session));
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", { xrCompatible: true, alpha: false, antialias: false, depth: false });
  if (!gl || typeof XRWebGLLayer === "undefined") return null;
  let stopped = false;
  let mine;
  try {
    mine = new XRWebGLLayer(session, gl);
    void session.updateRenderState({ baseLayer: mine });
  } catch {
    return null;
  }
  const t = { ...DEFAULT_THEME, ...own && /^#[0-9a-f]{6}$/i.test(own) ? { accent: own } : {} };
  const shade = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const glass = shade(t.glass);
  const accent = shade(t.accent);
  const [pw, ph] = ARRIVE_CARD.px;
  const words = `Arriving at ${title}`;
  const sign = tunnel ? drawCrossingSign([words, title === location.hostname ? "" : location.hostname], t.ink, 44) : null;
  const paper = sign?.canvas ?? document.createElement("canvas");
  const wide = sign ? CROSSING_SIGN.wide : ARRIVE_CARD.wide;
  const tall = sign?.tall ?? ARRIVE_CARD.tall;
  if (!sign) [paper.width, paper.height] = [pw, ph];
  const lineAt = sign ? [(sign.end + 22) / paper.height, (sign.end + 34) / paper.height] : [0.74, 0.78];
  const c = sign ? null : paper.getContext("2d");
  if (c) {
    c.fillStyle = t.glass;
    c.beginPath();
    c.roundRect(4, 4, pw - 8, ph - 8, 28);
    c.fill();
    c.lineWidth = 3;
    c.strokeStyle = t.accent;
    c.globalAlpha = 0.6;
    c.stroke();
    c.globalAlpha = 1;
    c.fillStyle = t.ink;
    c.textAlign = "center";
    c.textBaseline = "middle";
    const family = 'ui-sans-serif, system-ui, "Segoe UI", Roboto, "Helvetica Neue", sans-serif';
    let size = 64;
    do
      c.font = `600 ${size}px ${family}`;
    while (c.measureText(words).width > pw - 96 && (size -= 4) > 28);
    c.fillText(words, pw / 2, ph * 0.44);
  }
  const link = (vertex, fragment) => {
    const made = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      gl.attachShader(made, s);
    }
    gl.bindAttribLocation(made, 0, "corner");
    gl.linkProgram(made);
    return made;
  };
  const stars = tunnel ? createStars(gl) : null;
  const program = link(`#version 300 es
in vec2 corner;
uniform mat4 proj, view;
uniform vec3 at;
uniform vec2 size, front;
out vec2 uv;
void main() {
  uv = vec2(corner.x + 0.5, 0.5 - corner.y);
  gl_Position = proj * view * vec4(at + vec3(-front.y * corner.x * size.x, corner.y * size.y, front.x * corner.x * size.x), 1.0);
}`, `#version 300 es
precision mediump float;
in vec2 uv;
uniform sampler2D words;
uniform vec3 accent;
uniform float time;
uniform vec2 line;
out vec4 colour;
void main() {
  vec4 w = texture(words, uv);
  // The line that moves: a short bar running along under the words, so a held moment never looks stuck.
  float along = fract(time * 0.45);
  float bar = step(line.x, uv.y) * step(uv.y, line.y) * step(0.12, uv.x) * step(uv.x, 0.88);
  float lit = bar * (1.0 - smoothstep(0.0, 0.12, abs(uv.x - (0.12 + along * 0.76))));
  vec3 rgb = mix(w.rgb, accent, max(lit, bar * 0.18));
  ${sign ? "colour = vec4(rgb * w.a, w.a);" : "if (w.a < 0.02) discard;\n  colour = vec4(rgb, 1.0);"}
}`);
  const ok = gl.getProgramParameter(program, gl.LINK_STATUS);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-0.5, -0.5, 0.5, -0.5, -0.5, 0.5, 0.5, 0.5]), gl.STATIC_DRAW);
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, paper);
  if (sign) gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, sign ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const where = (n) => gl.getUniformLocation(program, n);
  const u = { proj: where("proj"), view: where("view"), at: where("at"), size: where("size"), front: where("front"), line: where("line"), words: where("words"), accent: where("accent"), time: where("time") };
  let space = null;
  session.requestReferenceSpace("local").then(
    (s) => space = s,
    () => session.requestReferenceSpace("viewer").then((s) => space = s, () => {
    })
  );
  const start = performance.now();
  const chose = (came.motion ?? loadVisitorTheme().motion) !== false;
  const clock = hyperspaceClock();
  let last = start;
  let middle = null;
  let ahead = [0, -1];
  let placed = false;
  const frame = (_now, f) => {
    if (stopped) return;
    const { baseLayer: layer, layers } = session.renderState;
    if (layer !== mine && (layer || placed || layers?.length)) return void quiet.stop();
    session.requestAnimationFrame(frame);
    if (!layer) return;
    placed = true;
    gl.bindFramebuffer(gl.FRAMEBUFFER, layer.framebuffer);
    if (tunnel) gl.clearColor(HYPERSPACE.ground[0] / 255, HYPERSPACE.ground[1] / 255, HYPERSPACE.ground[2] / 255, 1);
    else gl.clearColor(glass[0] * 0.35, glass[1] * 0.35, glass[2] * 0.35, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    const pose = space ? f.getViewerPose(space) : null;
    if (!pose) return;
    turnDrawn();
    const moving = !tunnel || !prefersReducedMotion() && (motion ? motion() : chose);
    if (tunnel) {
      if (!middle) {
        middle = pose.transform.position;
        const m = pose.transform.matrix;
        const across = Math.hypot(m[8], m[10]);
        if (across > 1e-3) ahead = [-m[8] / across, -m[10] / across];
        front = ahead;
      }
      const at = performance.now();
      const from = middle;
      const views = pose.views.flatMap((view) => {
        const vp = layer.getViewport(view);
        const eye = view.transform.position;
        return vp ? [{ x: vp.x, y: vp.y, width: vp.width, height: vp.height, proj: view.projectionMatrix, view: view.transform.inverse.matrix, eye: [eye.x - from.x, eye.y - from.y, eye.z - from.z] }] : [];
      });
      stars?.draw(views, { time: clock((at - last) / 1e3, moving), front: ahead });
      last = at;
    }
    if (!ok) return;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.uniform1i(u.words, 0);
    if (sign && middle) gl.uniform3f(u.at, middle.x + ahead[0] * CROSSING_SIGN.away, middle.y - CROSSING_SIGN.below - tall / 2, middle.z + ahead[1] * CROSSING_SIGN.away);
    else gl.uniform3f(u.at, 0, 0, -ARRIVE_CARD.ahead);
    gl.uniform2f(u.front, ahead[0], ahead[1]);
    gl.uniform2f(u.size, wide, tall);
    gl.uniform2f(u.line, lineAt[0], lineAt[1]);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.uniform3f(u.accent, accent[0], accent[1], accent[2]);
    gl.uniform1f(u.time, moving ? (performance.now() - start) / 1e3 : 0);
    for (const view of pose.views) {
      const vp = layer.getViewport(view);
      if (!vp) continue;
      gl.viewport(vp.x, vp.y, vp.width, vp.height);
      gl.uniformMatrix4fv(u.proj, false, view.projectionMatrix);
      gl.uniformMatrix4fv(u.view, false, view.transform.inverse.matrix);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    gl.disable(gl.BLEND);
  };
  session.requestAnimationFrame(frame);
  const quiet = {
    stop() {
      if (stopped) return;
      stopped = true;
      if (holding === quiet) holding = null;
      turnDrawn();
      let tries = 40;
      const release = () => {
        if (session.renderState.baseLayer === mine && !ended.has(session) && --tries > 0) return void setTimeout(release, 250);
        canvas.remove();
        gl.getExtension("WEBGL_lose_context")?.loseContext();
      };
      setTimeout(release, 0);
    }
  };
  return quiet;
}

export {
  whenSessionGranted,
  offerHeadset,
  HYPERSPACE,
  hyperspaceClock,
  hyperspaceField,
  wrapWhole,
  CROSSING_SIGN,
  HOME_ROW,
  unableToOpen,
  crossingGround,
  drawCrossingSign,
  prefersReducedMotion,
  ARRIVE_SESSION_INIT,
  sessionFeatures,
  sessionInit,
  ARRIVE_CARD,
  arriveImmersive,
  headsetComing,
  takeArrival,
  sayInputSources,
  STARS_TURN,
  starsHeld,
  pauseForStars,
  arrivalTimes,
  heldFront
};
