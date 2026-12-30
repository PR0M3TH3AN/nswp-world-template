import {
  starsHeld
} from "./shared-LQIXCFVI.js";
import {
  copiedRefused
} from "./shared-7TP2W7YE.js";
import {
  LISTEN_MOST_S,
  LISTEN_ORDER,
  cleanSpoken,
  hearWith,
  soundTo16k
} from "./shared-YTQ6TOAX.js";

// packages/sdk/src/speak-room.ts
function createRoomMic() {
  let track = null;
  let hushedBy = 0;
  return {
    track: () => track,
    take(next) {
      track = next;
      if (track) track.enabled = !hushedBy;
    },
    hush(on) {
      hushedBy = Math.max(0, hushedBy + (on ? 1 : -1));
      if (track) track.enabled = !hushedBy;
    }
  };
}
var speakRoomHere = null;
var speakRoomOfPage = () => speakRoomHere;
function setSpeakRoomOfPage(room) {
  speakRoomHere = room;
}
function watchAway(session, away) {
  const page = typeof document === "undefined" ? null : document;
  const hiddenBefore = !!page?.hidden;
  let over = false;
  const look = () => {
    if (over || session?.visibilityState === "hidden" || page?.hidden && !hiddenBefore) away();
  };
  const ended = () => {
    over = true;
    look();
  };
  session?.addEventListener?.("visibilitychange", look);
  session?.addEventListener?.("end", ended);
  page?.addEventListener?.("visibilitychange", look);
  return {
    look,
    stop() {
      session?.removeEventListener?.("visibilitychange", look);
      session?.removeEventListener?.("end", ended);
      page?.removeEventListener?.("visibilitychange", look);
    }
  };
}

// packages/sdk/src/listen-headset.ts
var HEADSET_FROM = "https://menu.bitbrowser.invalid";
var HEADSET_FAILS = ["busy", "lost", "language", "refused", "broken"];
var HEADSET_AGAIN = { every: 400, times: 6 };
var HEADSET_MOST = { piece: 16e4, names: 40, name: 40 };
function headsetListener(port) {
  let ids = 0;
  let shut = false;
  const waiting = /* @__PURE__ */ new Map();
  const post = (what) => !shut && port.postMessage(JSON.stringify(what));
  port.onmessage = ({ data }) => {
    if (typeof data !== "string" || data.length > 2e4) return;
    let a;
    try {
      a = JSON.parse(data);
    } catch {
      return;
    }
    if (a && typeof a === "object") waiting.get(a.id)?.(a);
  };
  const ready = (lang) => new Promise((done) => {
    if (shut) return done({ is: "no", why: "" });
    const id = ++ids;
    waiting.set(id, (a) => {
      waiting.delete(id);
      done(a?.ready === "yes" ? { is: "yes" } : { is: "no", why: typeof a?.why === "string" ? a.why.slice(0, 200) : "" });
    });
    post({ id, do: "ready", lang });
  });
  return {
    name: "this headset",
    stays: "here",
    ready,
    start({ lang, names, onWords, onEnd }) {
      let id = 0;
      let over = false;
      let finished = false;
      let tries = 0;
      let timer;
      let held = [];
      const end = (e) => {
        if (over) return;
        over = true;
        clearTimeout(timer);
        waiting.delete(id);
        onEnd(e);
      };
      const send = (sound) => {
        for (let at = 0; at < sound.length; at += HEADSET_MOST.piece) {
          const piece = sound.slice(at, at + HEADSET_MOST.piece);
          if (!shut) port.postMessage(piece.buffer, [piece.buffer]);
        }
      };
      const begin = () => {
        id = ++ids;
        waiting.set(id, heard);
        const list = (names ?? []).slice(0, HEADSET_MOST.names).map((x) => x.slice(0, HEADSET_MOST.name));
        post({ id, do: "start", lang, ...list.length ? { names: list } : {} });
        for (const piece of held ?? []) send(piece);
        if (finished) post({ id, do: "finish" });
      };
      const heard = (a) => {
        if (over) return;
        if (!a) return end({ is: "failed", why: "lost" });
        if (a.end === "done") return end({ is: "done" });
        if (a.end === "failed") {
          const why = HEADSET_FAILS.find((x) => x === a.why) ?? "broken";
          if (why !== "busy" || !held || tries++ >= HEADSET_AGAIN.times) return end({ is: "failed", why });
          waiting.delete(id);
          id = 0;
          timer = setTimeout(begin, HEADSET_AGAIN.every);
          return;
        }
        if (!Number.isInteger(a.n) || a.n < 0 || typeof a.text !== "string" || typeof a.upTo !== "number" || !Number.isFinite(a.upTo)) return;
        held = null;
        onWords({ n: a.n, text: a.text, settled: a.settled === true, upTo: a.upTo });
      };
      begin();
      return {
        give(sound) {
          if (over || finished) return;
          held?.push(sound.slice());
          if (id) send(sound);
        },
        finish() {
          if (over || finished) return;
          finished = true;
          if (id) post({ id, do: "finish" });
        },
        cancel() {
          if (over) return;
          over = true;
          clearTimeout(timer);
          waiting.delete(id);
          if (id) post({ id, do: "cancel" });
        }
      };
    },
    close() {
      if (shut) return;
      shut = true;
      port.onmessage = null;
      port.close();
      for (const told of [...waiting.values()]) told(null);
      waiting.clear();
    }
  };
}
var headsetNow = null;
var headsetWatched = false;
var headsetTold = /* @__PURE__ */ new Set();
function onHeadsetListener(fn) {
  if (!headsetWatched && typeof window !== "undefined" && typeof window.addEventListener === "function") {
    headsetWatched = true;
    window.addEventListener("message", (e) => {
      if (!e.isTrusted || e.source || e.origin !== HEADSET_FROM || e.data !== "speech/1" || !e.ports[0]) return;
      const old = headsetNow;
      headsetNow = headsetListener(e.ports[0]);
      void headsetNow.ready(navigator.language || "en");
      old?.close();
      headsetTold.forEach((tell2) => tell2());
    });
  }
  const tell = () => fn(headsetNow);
  headsetTold.add(tell);
  if (headsetNow) tell();
  return () => void headsetTold.delete(tell);
}

// packages/sdk/src/speech.ts
function toPcm16(samples, fromRate, toRate = 16e3) {
  if (!(fromRate > 0) || !(toRate > 0)) return new Int16Array(0);
  const step = fromRate / toRate;
  const out = new Int16Array(step <= 1 ? samples.length : Math.floor(samples.length / step));
  for (let i = 0; i < out.length; i++) {
    let sum = 0;
    let n = 0;
    const from = step <= 1 ? i : Math.floor(i * step);
    const to = step <= 1 ? i + 1 : Math.min(samples.length, Math.floor((i + 1) * step));
    for (let j = from; j < to; j++) {
      sum += samples[j];
      n++;
    }
    const v = Math.max(-1, Math.min(1, n ? sum / n : 0));
    out[i] = Math.round(v * 32767);
  }
  return out;
}
var MIC_REFUSED = "The microphone isn't allowed here.";
async function recordVoice(maxSeconds = 90) {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true } });
  const ctx = new AudioContext();
  const source = ctx.createMediaStreamSource(stream);
  const reader = ctx.createScriptProcessor(4096, 1, 1);
  const quiet = ctx.createGain();
  quiet.gain.value = 0;
  const chunks = [];
  let length = 0;
  const most = maxSeconds * ctx.sampleRate;
  reader.onaudioprocess = (e) => {
    if (length >= most) return;
    const data = new Float32Array(e.inputBuffer.getChannelData(0));
    chunks.push(data);
    length += data.length;
  };
  source.connect(reader);
  reader.connect(quiet);
  quiet.connect(ctx.destination);
  const end = () => {
    reader.onaudioprocess = null;
    source.disconnect();
    reader.disconnect();
    for (const track of stream.getTracks()) track.stop();
    void ctx.close();
  };
  return {
    async stop() {
      const rate = ctx.sampleRate;
      end();
      const all = new Float32Array(length);
      let at = 0;
      for (const c of chunks) {
        all.set(c.subarray(0, Math.min(c.length, length - at)), at);
        at += c.length;
      }
      return toPcm16(all, rate);
    },
    cancel: end
  };
}
async function openSpeakMic(o) {
  const stream = o.track ? new MediaStream([o.track.clone()]) : await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
  const end = () => stream.getTracks().forEach((t) => t.stop());
  try {
    for (const t of stream.getTracks()) t.enabled = true;
    const ctx = new AudioContext();
    const source = ctx.createMediaStreamSource(stream);
    const reader = ctx.createScriptProcessor(4096, 1, 1);
    const quiet = ctx.createGain();
    quiet.gain.value = 0;
    const to16k = soundTo16k(ctx.sampleRate);
    let closed = false;
    reader.onaudioprocess = (e) => !closed && o.onSound(to16k(e.inputBuffer.getChannelData(0)));
    stream.getTracks()[0]?.addEventListener("ended", () => !closed && o.lost());
    source.connect(reader);
    reader.connect(quiet);
    quiet.connect(ctx.destination);
    void ctx.resume?.();
    return {
      close() {
        if (closed) return;
        closed = true;
        reader.onaudioprocess = null;
        source.disconnect();
        reader.disconnect();
        end();
        void ctx.close();
      }
    };
  } catch (e) {
    end();
    throw e;
  }
}
function computerVoice(name, transcribe) {
  return {
    name,
    private: true,
    hear(o) {
      let recording = null;
      let over = false;
      const started = recordVoice().then(
        (r) => {
          if (over) r.cancel();
          else recording = r;
        },
        () => {
          over = true;
          o.onEnd(MIC_REFUSED);
        }
      );
      return {
        stop() {
          if (over) return;
          over = true;
          void started.then(async () => {
            if (!recording) return;
            try {
              const text = cleanSpoken(await transcribe(await recording.stop(), o.lang));
              if (text) o.onText(text);
              o.onEnd(text ? null : "Nothing was heard.");
            } catch (e) {
              o.onEnd(e instanceof Error && e.message ? e.message : "Your computer couldn't make that out.");
            }
          });
        },
        cancel() {
          if (over) return;
          over = true;
          void started.then(() => recording?.cancel());
          o.onEnd(null);
        }
      };
    }
  };
}
var SORRY = {
  "not-allowed": MIC_REFUSED,
  "service-not-allowed": "This browser won't turn speech into text here.",
  network: "This browser couldn't reach the service it uses to turn speech into text.",
  "no-speech": "Nothing was heard.",
  "audio-capture": "No microphone was found.",
  "language-not-supported": "This browser can't turn that language into text."
};
async function browserVoice(lang, scope = globalThis) {
  const w = scope;
  const Recognition = w.SpeechRecognition ?? w.webkitSpeechRecognition;
  if (!Recognition) return null;
  let local = false;
  try {
    local = await Recognition.available?.({ langs: [lang], processLocally: true }) === "available";
  } catch {
  }
  return {
    name: local ? "this browser, on this device" : "this browser",
    private: local,
    hear(o) {
      const rec = new Recognition();
      rec.lang = o.lang;
      rec.continuous = true;
      rec.interimResults = false;
      if (local) rec.processLocally = true;
      let text = "";
      let why = null;
      let dropped = false;
      rec.onresult = (e) => {
        for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) text += `${e.results[i][0].transcript} `;
      };
      rec.onerror = (e) => {
        if (e.error !== "aborted") why = SORRY[e.error] ?? "This browser couldn't turn that into text.";
      };
      rec.onend = () => {
        const said = dropped ? "" : cleanSpoken(text);
        if (said) o.onText(said);
        o.onEnd(dropped ? null : why ?? (said ? null : "Nothing was heard."));
      };
      try {
        rec.start();
      } catch {
        o.onEnd("This browser couldn't start listening.");
      }
      return {
        stop: () => rec.stop(),
        cancel() {
          dropped = true;
          rec.abort();
        }
      };
    }
  };
}
var AGREED = "nswp:speech-may-leave";
var isListener = (s) => "start" in s;
var HUSHED = " The room can't hear you now.";
var SPEAK_TAIL_MS = 200;
function createVoice(o = {}) {
  const lang = o.lang ?? (typeof navigator === "undefined" ? "en" : navigator.language || "en");
  const sources = [];
  const listeners = [];
  const heard = /* @__PURE__ */ new Set();
  let state = "idle";
  let hearing = null;
  let hearsay = null;
  let endRecording = () => {
  };
  let takeUp = () => {
  };
  let askedAt = 0;
  let storage = null;
  try {
    storage = o.storage === void 0 ? localStorage : o.storage;
  } catch {
  }
  const tell = () => heard.forEach((fn) => fn());
  const set = (next) => {
    state = next;
    tell();
  };
  const agreed = () => {
    try {
      return storage?.getItem(AGREED) === "yes";
    } catch {
      return false;
    }
  };
  const mayHear = () => listeners.filter((l) => l.stays !== "away" || agreed());
  const pick = () => sources.find((s) => s.private) ?? sources[0] ?? null;
  const add = (source) => {
    const list = isListener(source) ? listeners : sources;
    list.push(source);
    tell();
    return () => {
      const at = list.indexOf(source);
      if (at >= 0) list.splice(at, 1);
      tell();
    };
  };
  void (o.browser ?? browserVoice(lang)).then((b) => b && add(b));
  if (o.headset !== false) {
    let gone = null;
    onHeadsetListener((l) => {
      gone?.();
      gone = l && add(l);
    });
  }
  const theirRoom = () => voice.room ?? speakRoomOfPage();
  const hushRoom = () => {
    const room = theirRoom();
    if (!room) return { line: "", hear() {
    } };
    const line = room.track() ? HUSHED : "";
    room.hush(true);
    let done = false;
    return {
      line,
      hear() {
        if (done) return;
        done = true;
        room.hush(false);
      }
    };
  };
  const watchWorn = (away) => {
    const session = o.session?.();
    return session ? watchAway(session, away) : null;
  };
  const hearLive = ({ onText, say }) => {
    const source = pick();
    if (!source) {
      set("idle");
      return say("Nothing here can turn speech into text.");
    }
    if (!source.private && !agreed()) {
      if (!(state === "asking" && Date.now() - askedAt < 2e4)) {
        askedAt = Date.now();
        set("asking");
        return say("Your browser turns speech into text itself, and may send your voice to its maker to do it. Press again to go ahead.");
      }
      try {
        storage?.setItem(AGREED, "yes");
      } catch {
      }
    }
    set("listening");
    const hush = hushRoom();
    endRecording = hush.hear;
    say(`Listening, with ${source.name}.${hush.line} Press again when you have finished.`);
    let over = false;
    const worn = watchWorn(() => state === "listening" && voice.toggle({ onText, say }));
    const mine = source.hear({
      lang,
      onText,
      onEnd(why) {
        if (over) return;
        over = true;
        worn?.stop();
        hush.hear();
        hearing = null;
        set("idle");
        say(why ?? "");
      }
    });
    if (!over) hearing = mine;
  };
  const record = (first) => {
    let to = first;
    const say = (line) => to.say(line);
    takeUp = (next) => void (to = next);
    set("listening");
    const track = theirRoom()?.track() ?? null;
    let mic = null;
    let closed = false;
    let begun = false;
    let owed = false;
    let tail = null;
    const opening = (o.mic ?? openSpeakMic)({
      track,
      onSound(sound) {
        mine.give(sound);
        tail?.();
      },
      lost: () => mine === hearsay && state === "listening" && finish("The microphone went away.")
    });
    const hush = hushRoom();
    const worn = watchWorn(() => mic && finish());
    const close = () => {
      closed = true;
      worn?.stop();
      clearTimeout(most);
      hush.hear();
      const was = mic;
      mic = null;
      was?.close();
    };
    const finish = (line = "Working out what you said\u2026") => {
      if (state !== "listening") return;
      clearTimeout(most);
      hush.hear();
      set("working");
      say(line);
      let done = false;
      const settle = () => {
        if (done) return;
        done = true;
        clearTimeout(wait);
        tail = null;
        close();
        mine.finish();
        if (owed) mine.again();
        owed = false;
      };
      const wait = setTimeout(settle, SPEAK_TAIL_MS);
      tail = settle;
    };
    const most = setTimeout(() => finish("That is two minutes, the most at once. Working out what you said\u2026"), LISTEN_MOST_S * 1e3);
    const forget = () => {
      if (hearsay !== mine) return;
      hearsay = null;
      endRecording = () => {
      };
    };
    const mine = hearWith({
      listeners: mayHear,
      lang,
      names: voice.names,
      onListener(l) {
        begun = true;
        if (state === "listening") say(`Listening, with ${l.name}.${hush.line} Press again when you have finished.`);
      },
      onText: (text) => to.onText(text),
      onUnsettled: (text) => to.onWords?.(text),
      onDone(some) {
        close();
        forget();
        set("idle");
        say(some ? "" : "Nothing was heard.");
      },
      onFailed(why) {
        if (!begun) {
          close();
          mine.cancel();
          forget();
          set("idle");
          return pick() ? hearLive(to) : say(why ?? "Nothing here can turn speech into text just now.");
        }
        if (state === "listening") {
          owed = true;
          return say(`Still recording: the words come when you have finished.${hush.line} Press again then.`);
        }
        close();
        set("kept");
        say(`${why ? `${why} ` : ""}The words didn't come. What you said is kept: press Speak to try again.`);
      }
    });
    hearsay = mine;
    endRecording = (now) => now ? close() : finish();
    say(`Listening.${hush.line} Press again when you have finished.`);
    opening.then(
      (m) => {
        if (closed) return m.close();
        mic = m;
        worn?.look();
      },
      () => {
        if (hearsay !== mine) return;
        close();
        mine.cancel();
        forget();
        set("idle");
        say(MIC_REFUSED);
      }
    );
  };
  const voice = {
    add,
    room: null,
    names: [],
    get source() {
      const l = LISTEN_ORDER.flatMap((s) => listeners.filter((x) => x.stays === s))[0];
      return l && (l.stays !== "away" || !pick()) ? { name: l.name, private: l.stays !== "away" } : pick();
    },
    get state() {
      return state;
    },
    toggle(to) {
      if (state === "listening") {
        if (hearsay) return endRecording();
        set("working");
        endRecording();
        to.say("Working out what you said\u2026");
        return hearing?.stop();
      }
      if (state === "working") return;
      if (state === "kept" && hearsay) {
        takeUp(to);
        set("working");
        to.say("Working out what you said\u2026");
        return hearsay.again();
      }
      if (mayHear().length) record(to);
      else hearLive(to);
    },
    warm() {
      for (const l of mayHear()) l.ready(lang).catch(() => {
      });
    },
    cancel() {
      const was = hearing;
      hearing = null;
      hearsay?.cancel();
      const end = endRecording;
      endRecording = () => {
      };
      hearsay = null;
      end(true);
      was?.cancel();
      if (state !== "idle") set("idle");
    },
    subscribe(fn) {
      heard.add(fn);
      return () => heard.delete(fn);
    }
  };
  return voice;
}

// packages/sdk/src/press-pointer.ts
import * as THREE from "three";
var PRESS_POINTER = {
  /** The line, in metres: it begins this far in front of where the hand's ray does, its tip, and has faded out by `ends`. */
  begins: 0,
  ends: 0.28,
  /** Its width at the hand and where it fades out, in metres. */
  width: [5e-3, 15e-4],
  lineAlpha: 0.85,
  /** The dot on a thing to press, in degrees across as the eye sees it at any distance, and its size while the trigger is down. */
  dot: 0.9,
  pressed: 0.65,
  /** It is a see-through disc, so that a word under it can be read, with a small bright middle: how much of it the middle is, and how solid the rest. */
  middle: 0.34,
  veil: 0.26,
  /** On an empty place of a menu, and on the edge of one near by, a plain filled dot: its degrees across, and how clear. */
  quiet: { dot: 0.6, clear: 0.75 },
  /** The way to a menu near by: how clear the line is, of what it is on one. */
  near: 0.4,
  /** Nearer than this, in metres, a finger is at the thing: the dot alone. */
  touching: 0.12,
  /** Seconds to come and go, and to wait after leaving, so an edge doesn't flicker. */
  fade: 0.1,
  hold: 0.1,
  /** Metres a second: faster than this over the ground, nothing in the world shows. */
  moving: 0.6
};
var hits = /* @__PURE__ */ new WeakMap();
var turn = new THREE.Matrix3();
function noteHit(raycaster, hit) {
  let kept = hits.get(raycaster);
  if (!kept) hits.set(raycaster, kept = { point: new THREE.Vector3(), facing: new THREE.Vector3() });
  kept.point.copy(hit.point);
  const toward = raycaster.ray.direction;
  if (hit.face) kept.facing.copy(hit.face.normal).applyMatrix3(turn.getNormalMatrix(hit.object.matrixWorld)).normalize();
  if (!hit.face || !(kept.facing.lengthSq() > 0.5)) kept.facing.copy(toward).negate();
  if (kept.facing.dot(toward) > 0) kept.facing.negate();
}
var lastHit = (raycaster) => hits.get(raycaster) ?? null;
function pointsTo(f) {
  if (f.press.does === "panel") return true;
  if (f.menuOpen || f.quiet || f.speed > PRESS_POINTER.moving) return false;
  if (f.press.does === "mean") return !f.press.walk;
  return f.press.does === "person" || f.press.does === "door" || f.press.does === "gate";
}
function soft(at, shade, index) {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(at, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(shade, 4));
  g.setIndex(index);
  return g;
}
function lineShape() {
  const { begins, ends, width } = PRESS_POINTER;
  const steps = 10;
  const at = [];
  const shade = [];
  const index = [];
  for (let i = 0; i <= steps; i++) {
    const k = i / steps;
    const half = (width[0] + (width[1] - width[0]) * k) / 2 * (i === 0 ? 0.3 : 1);
    const clear = (1 - k) ** 1.4;
    for (const [x, a] of [[-half, 0], [0, clear], [half, 0]]) {
      at.push(x, 0, begins + (ends - begins) * k);
      shade.push(1, 1, 1, a);
    }
    if (i < steps) for (const j of [i * 3, i * 3 + 1]) index.push(j, j + 1, j + 3, j + 1, j + 4, j + 3);
  }
  return soft(at, shade, index);
}
var quietDot = () => [[0.46, 1, 1], [0.5, 1, 1], [0.52, 0, 0.8], [0.58, 0, 0.7], [0.68, 0, 0]];
var buttonDot = () => {
  const [m, v] = [PRESS_POINTER.middle / 2, PRESS_POINTER.veil];
  return [[m * 0.92, 1, 1], [m, 1, 1], [m * 1.06, 0, 0.7], [m * 1.3, 0, 0.45], [m * 1.5, 1, v], [0.4, 1, v * 0.85], [0.5, 1, v * 0.4], [0.58, 1, 0]];
};
function dotShape(rings) {
  const around = 28;
  const at = [0, 0, 0];
  const shade = [1, 1, 1, 1];
  const index = [];
  rings.forEach(([out, light, solid], r) => {
    for (let i = 0; i < around; i++) {
      const a = i / around * Math.PI * 2;
      at.push(Math.cos(a) * out, Math.sin(a) * out, 0);
      shade.push(light, light, light, solid);
      const [me, next] = [1 + r * around + i, 1 + r * around + (i + 1) % around];
      if (r === 0) index.push(0, me, next);
      else index.push(me - around, me, next, me - around, next, next - around);
    }
  });
  return soft(at, shade, index);
}
function createPressPointer(parent) {
  const material = () => new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, side: THREE.DoubleSide, depthTest: false, depthWrite: false, fog: false, toneMapped: false });
  const group = new THREE.Group();
  group.name = "nswp-press-pointer";
  const line = new THREE.Mesh(lineShape(), material());
  const [onButton, onNothing] = [dotShape(buttonDot()), dotShape(quietDot())];
  const dot = new THREE.Mesh(onButton, material());
  line.name = "nswp-press-line";
  dot.name = "nswp-press-dot";
  for (const m of [line, dot]) {
    m.frustumCulled = false;
    m.renderOrder = 40;
    m.raycast = () => {
    };
    group.add(m);
  }
  group.visible = false;
  parent.add(group);
  let shown = 0;
  let left = Infinity;
  let size = PRESS_POINTER.dot;
  let withLine = 1;
  let lineClear = 1;
  let dotClear = 1;
  const eye = new THREE.Vector3();
  const from = new THREE.Vector3();
  const point = new THREE.Vector3();
  const facing = new THREE.Vector3();
  const way = new THREE.Vector3();
  const [x, y, z] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  const basis = new THREE.Matrix4();
  const front = new THREE.Vector3(0, 0, 1);
  return {
    group,
    update(dt, camera, on) {
      const step = PRESS_POINTER.fade > 0 ? dt / PRESS_POINTER.fade : 1;
      if (on) {
        left = 0;
        from.copy(on.from);
        point.copy(on.hit.point);
        facing.copy(on.hit.facing);
        const quiet = on.says === "empty" || on.says === "near";
        const ease = shown > 0 ? Math.min(1, step) : 1;
        dot.geometry = quiet ? onNothing : onButton;
        size += ((on.down ? PRESS_POINTER.pressed : 1) * (quiet ? PRESS_POINTER.quiet.dot : PRESS_POINTER.dot) - size) * ease;
        dotClear += ((quiet ? PRESS_POINTER.quiet.clear : 1) * (on.clear ?? 1) - dotClear) * ease;
        lineClear += ((on.says === "near" ? PRESS_POINTER.near : 1) * (on.clear ?? 1) - lineClear) * ease;
      } else left += dt;
      shown = Math.min(1, Math.max(0, shown + (left <= PRESS_POINTER.hold ? step : -step)));
      group.visible = shown > 0;
      if (!group.visible) return;
      camera.getWorldPosition(eye);
      const far = z.copy(point).sub(from).length();
      const wants = far > PRESS_POINTER.touching ? 1 : 0;
      withLine += (wants - withLine) * Math.min(1, step);
      if (far > 1e-4) {
        z.divideScalar(far);
        if (on?.along) way.copy(on.along).normalize();
        else if (on) way.set(0, 0, 0);
        if (way.lengthSq() > 0.5) z.copy(way);
        x.crossVectors(z, y.copy(eye).sub(from)).normalize();
        if (x.lengthSq() < 0.5) x.set(1, 0, 0);
        y.crossVectors(z, x);
        line.quaternion.setFromRotationMatrix(basis.makeBasis(x, y, z));
        line.position.copy(from);
        line.scale.set(1, 1, Math.min(1, far * 0.8 / PRESS_POINTER.ends));
      }
      line.material.opacity = PRESS_POINTER.lineAlpha * shown * withLine * lineClear;
      line.visible = line.material.opacity > 0.01;
      dot.material.opacity = shown * dotClear;
      dot.quaternion.setFromUnitVectors(front, facing);
      dot.position.copy(point).addScaledVector(facing, 2e-3);
      dot.scale.setScalar(2 * eye.distanceTo(point) * Math.tan(THREE.MathUtils.degToRad(size / 2)));
    },
    hide() {
      shown = 0;
      left = Infinity;
      group.visible = false;
    },
    dispose() {
      group.removeFromParent();
      for (const g of [line.geometry, onButton, onNothing]) g.dispose();
      for (const m of [line, dot]) m.material.dispose();
    }
  };
}

// packages/sdk/src/kit-boards.ts
var kitBoards = /* @__PURE__ */ new Set();
function kitBoard(board) {
  kitBoards.add(board);
  return () => void kitBoards.delete(board);
}
var kitBoardsNow = () => kitBoards;
var kitFronts = /* @__PURE__ */ new Set();
function kitFront(front) {
  kitFronts.add(front);
  return () => void kitFronts.delete(front);
}
function onKitFront(raycaster) {
  for (const front of kitFronts) if (front.pick(raycaster)) return true;
  return false;
}

// packages/sdk/src/keyboard-late.ts
import * as THREE2 from "three";

// packages/sdk/src/late.ts
function askAgain(load, from, fetchAt = (address) => import(
  /* @vite-ignore */
  address
)) {
  const written = importedAddress(String(load));
  let failed = 0;
  return async () => {
    try {
      return await (failed && written ? fetchAt(`${new URL(written, from).href}?again=${failed + 1}`) : load());
    } catch (e) {
      failed++;
      throw e;
    }
  };
}
var importedAddress = (text) => /\bimport\(\s*(["'`])([^"'`]+)\1\s*\)/.exec(text)?.[2] ?? null;
var QUIET = {
  /** How often it looks whether the place stands still, in ms. */
  lookMs: 500,
  /** The pictures drawn since the page itself had loaded, and the time it has to have been so, before anything is fetched. */
  frames: 30,
  restMs: 2e3,
  /** From one part to the next, in ms: never two at once. */
  apartMs: 250
};
var quietQueue = [];
var quietBusy = false;
async function runQuiet() {
  if (quietBusy) return;
  quietBusy = true;
  for (let next = quietQueue.shift(); next; next = quietQueue.shift()) {
    try {
      await next();
    } catch {
    }
    await new Promise((ok) => setTimeout(ok, QUIET.apartMs));
  }
  quietBusy = false;
}
function onceQuiet(run, o) {
  if (typeof document === "undefined" || typeof window === "undefined") return () => {
  };
  let off = false;
  let ready = !o.after;
  o.after?.then(() => ready = true, () => ready = true);
  let since = null;
  let timer = null;
  const look = () => {
    timer = null;
    if (off) return;
    const still = ready && document.readyState === "complete" && document.visibilityState !== "hidden" && !starsHeld();
    if (!still) since = null;
    else since ??= { at: performance.now(), frame: o.frames() };
    if (since && performance.now() - since.at >= (o.soon ? 0 : QUIET.restMs) && o.frames() - since.frame >= QUIET.frames) {
      quietQueue.push(() => off ? void 0 : run());
      return void runQuiet();
    }
    timer = setTimeout(look, QUIET.lookMs);
  };
  timer = setTimeout(look, QUIET.lookMs);
  return () => {
    off = true;
    if (timer) clearTimeout(timer);
  };
}

// packages/sdk/src/keyboard-late.ts
var PASTE_SAID = {
  empty: "Nothing to paste: the clipboard is empty.",
  /** The browser refused, and the headset has its own keyboard: handed over to it. */
  toSystem: "This browser keeps its clipboard from the page. Paste with the headset's keyboard, open now.",
  /** The browser refused, and there is no keyboard of the headset's own: `copiedRefused`'s words, for "the words". */
  refused: (inFrame) => copiedRefused("Copy the words", inFrame)
};
var KEYS_LATE = {
  /** Keys that come sooner than this after the press aren't announced: they are the answer themselves. In ms. */
  slowMs: 600,
  /** Asked this long ago and only here now, they don't come up by themselves: somebody may be at something else. In ms. */
  keptMs: 15e3,
  coming: "One moment, the keyboard is loading\u2026",
  failed: "The keyboard didn't load. Press again, or refresh the page.",
  ready: "The keyboard is here now. Press again."
};
var sayOnPage = null;
var takeBack = null;
function setKeysSayOfPage(say, unsay) {
  sayOnPage = say;
  takeBack = unsay ?? null;
}
function createKeyboard(o, load = askAgain(() => import("./shared-R3W7CDQ2.js"), import.meta.url)) {
  const group = new THREE2.Group();
  group.name = "keyboard";
  group.visible = false;
  o.scene.add(group);
  const voice = o.voice ?? createVoice({ session: o.session });
  let keys = null;
  let coming = false;
  let tried = false;
  let gone = false;
  let asked = null;
  let live = null;
  let slow;
  let announced = false;
  const hush = () => {
    clearTimeout(slow);
    if (announced) takeBack?.(KEYS_LATE.coming);
    announced = false;
  };
  const drop = () => {
    hush();
    const [was, put] = [asked, live];
    asked = live = null;
    was?.answer(null);
    put?.onClose?.();
  };
  const come = () => {
    if (keys || coming || gone) return;
    coming = tried = true;
    load().then(
      ({ createKeys }) => {
        coming = false;
        hush();
        if (gone) return;
        keys = createKeys({ ...o, voice, group });
        const [was, put] = [asked, live];
        asked = live = null;
        if (put) return keys.live(put);
        if (!was) return;
        if (was.o.on?.there === false) return was.answer(null);
        if (performance.now() - was.at <= KEYS_LATE.keptMs) return void keys.ask(was.o).then(was.answer);
        was.answer(null);
        sayOnPage?.(KEYS_LATE.ready);
      },
      () => {
        coming = false;
        const wanted = asked || live;
        drop();
        if (wanted && !gone) sayOnPage?.(KEYS_LATE.failed);
      }
    );
  };
  const want = () => {
    slow = setTimeout(() => {
      announced = true;
      sayOnPage?.(KEYS_LATE.coming);
    }, KEYS_LATE.slowMs);
    come();
  };
  return {
    group,
    voice,
    get open() {
      return !!keys?.open;
    },
    get isLive() {
      return keys ? keys.isLive : !!live;
    },
    get inMenu() {
      return !!keys?.inMenu;
    },
    live(l) {
      if (keys) return keys.live(l);
      drop();
      live = l;
      want();
    },
    closeLive() {
      if (keys) keys.closeLive();
      else if (live) drop();
    },
    ask(a) {
      if (keys) return keys.ask(a);
      drop();
      return new Promise((answer) => {
        asked = { at: performance.now(), o: a, answer };
        want();
      });
    },
    cancel() {
      if (keys) keys.cancel();
      else drop();
    },
    pick: (raycaster) => keys?.pick(raycaster) ?? null,
    aim: (hit, hand) => keys?.aim(hit, hand),
    press: (hit) => keys?.press(hit),
    down: (hit, hand) => !!keys?.down(hit, hand),
    up: (hit, hand) => !!keys?.up(hit, hand),
    drop: (hand) => keys?.drop(hand),
    boards: () => keys?.boards() ?? [],
    pointOf: (hit) => keys?.pointOf(hit) ?? null,
    info: () => keys?.info() ?? { open: false, live: false, title: "", value: "", layer: "letters", shift: "off", ctrl: false, keys: [], voice: voice.state, notice: "" },
    update(t) {
      if (keys) keys.update(t);
      else if (!tried && o.session?.()) come();
    },
    dispose() {
      gone = true;
      drop();
      if (keys) keys.dispose();
      else o.scene.remove(group);
    }
  };
}

export {
  askAgain,
  onceQuiet,
  createRoomMic,
  setSpeakRoomOfPage,
  toPcm16,
  recordVoice,
  computerVoice,
  browserVoice,
  createVoice,
  PRESS_POINTER,
  noteHit,
  lastHit,
  pointsTo,
  createPressPointer,
  kitBoard,
  kitBoardsNow,
  kitFront,
  onKitFront,
  PASTE_SAID,
  setKeysSayOfPage,
  createKeyboard
};
