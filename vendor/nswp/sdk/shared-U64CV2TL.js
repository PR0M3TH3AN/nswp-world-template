import {
  holdFullscreen
} from "./shared-YXKIA6N6.js";
import {
  DEFAULT_THEME
} from "./shared-MHG6CCPB.js";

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
  hint.textContent = waiting ? "Back into VR, as soon as BitLogin is done." : ready;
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
    hint.textContent = "Starting VR\u2026";
    clearTimeout(gaveUp);
    gaveUp = setTimeout(failed, GIVE_UP_MS);
    enter();
  };
  const failed = () => {
    clearTimeout(gaveUp);
    if (!up) return;
    tried = -Infinity;
    hint.textContent = "That press didn't start VR. Press again, anywhere.";
  };
  flat.addEventListener("click", stay);
  const dim = (on) => {
    go.disabled = on;
    scrim.style.opacity = on ? "0.55" : "1";
    hint.textContent = on ? "Back into VR, as soon as BitLogin is done." : ready;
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
var times = { called: null, asked: null, given: null, taken: null, why: null };
var granted = false;
var ARRIVAL_CHARS = 16 * 1024;
var cameImmersive = (() => {
  try {
    if (typeof location === "undefined" || typeof location.hash !== "string") return false;
    const value = new URLSearchParams(location.hash.slice(1)).get("nswp");
    if (!value || value.length > ARRIVAL_CHARS) return false;
    const bytes = Uint8Array.from(atob(value.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
    const json = JSON.parse(new TextDecoder().decode(bytes));
    return typeof json?.v === "string" && json.v.startsWith("nswp/arrival/") && json.immersive === true;
  } catch {
    return false;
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
    asked = xr.requestSession("immersive-vr", sessionInit()).then(
      (session) => {
        times.given = performance.now();
        session.addEventListener("end", () => {
          holding?.stop();
          holding = null;
        });
        if (!taken) holding = holdArrival(session, o.title || (typeof document !== "undefined" ? document.title : "") || location.hostname, o.accent, o.style === "wormhole");
        return session;
      },
      () => {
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
  if (!asked && (cameImmersive || o.immersive === true)) ask("arrival");
}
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
function arrivalTimes() {
  return { ...times };
}
function holdArrival(session, title, own, tunnel = false) {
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
  const paper = document.createElement("canvas");
  paper.width = pw;
  paper.height = ph;
  const c = paper.getContext("2d");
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
    const words = `Arriving at ${title}`;
    do
      c.font = `600 ${size}px ${family}`;
    while (c.measureText(words).width > pw - 96 && (size -= 4) > 28);
    c.fillText(words, pw / 2, ph * 0.44);
  }
  const shader = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  };
  const program = gl.createProgram();
  gl.attachShader(program, shader(gl.VERTEX_SHADER, `#version 300 es
in vec2 corner;
uniform mat4 proj, view;
uniform vec3 at;
uniform vec2 size;
out vec2 uv;
void main() {
  uv = vec2(corner.x + 0.5, 0.5 - corner.y);
  gl_Position = proj * view * vec4(at + vec3(corner * size, 0.0), 1.0);
}`));
  gl.attachShader(program, shader(gl.FRAGMENT_SHADER, `#version 300 es
precision mediump float;
in vec2 uv;
uniform sampler2D words;
uniform vec3 accent;
uniform float time;
out vec4 colour;
void main() {
  vec4 w = texture(words, uv);
  // The line that moves: a short bar running along under the words, so a held moment never looks stuck.
  float along = fract(time * 0.45);
  float bar = step(0.74, uv.y) * step(uv.y, 0.78) * step(0.12, uv.x) * step(uv.x, 0.88);
  float lit = bar * (1.0 - smoothstep(0.0, 0.12, abs(uv.x - (0.12 + along * 0.76))));
  vec3 rgb = mix(w.rgb, accent, max(lit, bar * 0.18));
  if (w.a < 0.02) discard;
  colour = vec4(rgb, 1.0);
}`));
  gl.bindAttribLocation(program, 0, "corner");
  gl.linkProgram(program);
  const ok = gl.getProgramParameter(program, gl.LINK_STATUS);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-0.5, -0.5, 0.5, -0.5, -0.5, 0.5, 0.5, 0.5]), gl.STATIC_DRAW);
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, paper);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const where = (n) => gl.getUniformLocation(program, n);
  const u = { proj: where("proj"), view: where("view"), at: where("at"), size: where("size"), words: where("words"), accent: where("accent"), time: where("time") };
  let space = null;
  session.requestReferenceSpace("local").then(
    (s) => space = s,
    () => session.requestReferenceSpace("viewer").then((s) => space = s, () => {
    })
  );
  const start = performance.now();
  const frame = (_now, f) => {
    if (stopped) return;
    const layer = session.renderState.baseLayer;
    if (layer && layer !== mine) return void quiet.stop();
    session.requestAnimationFrame(frame);
    if (!layer) return;
    gl.bindFramebuffer(gl.FRAMEBUFFER, layer.framebuffer);
    if (tunnel) gl.clearColor(5 / 255, 13 / 255, 32 / 255, 1);
    else gl.clearColor(glass[0] * 0.35, glass[1] * 0.35, glass[2] * 0.35, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    const pose = space ? f.getViewerPose(space) : null;
    if (!pose || !ok) return;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.uniform1i(u.words, 0);
    gl.uniform3f(u.at, 0, 0, -ARRIVE_CARD.ahead);
    gl.uniform2f(u.size, ARRIVE_CARD.wide, ARRIVE_CARD.tall);
    gl.uniform3f(u.accent, accent[0], accent[1], accent[2]);
    gl.uniform1f(u.time, tunnel ? 0 : (performance.now() - start) / 1e3);
    for (const view of pose.views) {
      const vp = layer.getViewport(view);
      if (!vp) continue;
      gl.viewport(vp.x, vp.y, vp.width, vp.height);
      gl.uniformMatrix4fv(u.proj, false, view.projectionMatrix);
      gl.uniformMatrix4fv(u.view, false, view.transform.inverse.matrix);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
  };
  session.requestAnimationFrame(frame);
  const quiet = {
    stop() {
      if (stopped) return;
      stopped = true;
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
  ARRIVE_SESSION_INIT,
  sessionFeatures,
  sessionInit,
  ARRIVE_CARD,
  arriveImmersive,
  takeArrival,
  sayInputSources,
  arrivalTimes
};
