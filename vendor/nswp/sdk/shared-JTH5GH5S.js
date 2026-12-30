import {
  NO_ANSWER_HOLD,
  arrival,
  askWell,
  bytesToHex,
  createNoAnswer,
  fetchAtByHash,
  fetchByHashSaying,
  onFileHostsChange,
  sha256
} from "./shared-7X3EVHIT.js";
import {
  arrivedSettings,
  reportSettings
} from "./shared-7TP2W7YE.js";

// packages/sdk/src/scene-frame.ts
var hooked = /* @__PURE__ */ new WeakMap();
var KEPT_MOST = 64;
function onSceneFrame(scene, run) {
  hookScene(scene, "onBeforeRender", hooked, run);
}
var lasts = /* @__PURE__ */ new WeakMap();
function onSceneFrameLast(scene, run) {
  let runs = lasts.get(scene);
  if (!runs) {
    const list = [];
    runs = list;
    lasts.set(scene, list);
  }
  if (!runs.includes(run)) runs.push(run);
  hookScene(scene, "onBeforeRender", hooked, null);
}
function hookScene(scene, key, lists, run) {
  let runs = lists.get(scene);
  if (!runs) {
    const list = [];
    runs = list;
    lists.set(scene, list);
    const owns = [scene[key]];
    let depth = 0;
    const fire = function(...args) {
      if (depth > 0) {
        const older = owns[owns.length - 1 - depth];
        if (!older) return;
        const was = depth;
        depth = was + 1;
        try {
          older.apply(this, args);
        } finally {
          depth = was;
        }
        return;
      }
      depth = 1;
      try {
        owns[owns.length - 1].apply(this, args);
      } finally {
        depth = 0;
      }
      for (const r of list) r(args[0], scene, args[2]);
      const last = key === "onBeforeRender" ? lasts.get(scene) : void 0;
      if (last) for (const r of last) r(args[0], scene, args[2]);
    };
    Object.defineProperty(scene, key, {
      configurable: true,
      enumerable: true,
      get: () => fire,
      set: (fn) => {
        if (fn === fire) {
          if (owns.length > 1) owns.pop();
          return;
        }
        owns.push(fn);
        if (owns.length > KEPT_MOST) owns.shift();
      }
    });
  }
  if (run && !runs.includes(run)) runs.push(run);
}
var ended = /* @__PURE__ */ new WeakMap();
var drawnOnly = /* @__PURE__ */ new WeakSet();
var sceneFrames = (scene) => ({
  before: [...hooked.get(scene) ?? [], ...lasts.get(scene) ?? []],
  after: (ended.get(scene) ?? []).filter((run) => !drawnOnly.has(run))
});
function onSceneFrameEnd(scene, run) {
  hookScene(scene, "onAfterRender", ended, run);
}
function onSceneDrawn(scene, run) {
  drawnOnly.add(run);
  onSceneFrameEnd(scene, run);
}

// packages/sdk/src/held-view.ts
var HELD_HOLD = {
  across: 0.72,
  down: 0.9,
  depth: 0.38,
  widest: 0.3,
  tallest: 0.62,
  turn: [0.05, 0.07, 0.02]
};
var HELD_HOLD_SHOULDER = {
  across: 0.63,
  down: 0.87,
  depth: 0.37,
  widest: 1,
  tallest: 1,
  turn: [0.01, 0.03, 0],
  past: 0.07
};
var SHOULDER_LONG = 0.6;
var atShoulder = (described) => !!described && (described.size?.[2] ?? 0) >= SHOULDER_LONG && !!(described.aim || described.muzzle);
var heldCounter = (size, aspect = null) => aspect === null ? [0, size.tall + 0.028, 0] : [Math.min(0.23, 0.18 * aspect), size.tall / 2, -0.07];
var HELD_HOLD_TOUCH = {
  across: 0.59,
  down: 0.9,
  depth: 0.38,
  widest: 0.42,
  tallest: 0.38,
  turn: [0.05, 0.07, 0.02]
};
var heldSize = (size) => ({ wide: size[0] ?? 0.2, tall: size[1] ?? 0.3, long: size[2] ?? 0.2 });
function shownSize(size, turn) {
  const [rx, ry, rz] = turn.map(Math.abs);
  const wide = size.wide * Math.cos(ry) + size.long * Math.sin(ry) + size.tall * Math.sin(rz);
  const tall = size.tall * Math.cos(rz) * Math.cos(rx) + size.wide * Math.sin(rz) + size.long * Math.sin(rx);
  return { wide, tall };
}
var nearEnd = (size, turn) => size.long / 2 * Math.cos(turn[1] ?? 0) * Math.cos(turn[0] ?? 0);
function placeInView(view, hold, size) {
  const half = Math.tan(view.fov * Math.PI / 360);
  const shown2 = shownSize(size, hold.turn);
  const back = nearEnd(size, hold.turn);
  const depth = hold.past !== void 0 ? Math.max(hold.depth, back - hold.past) : Math.max(hold.depth, back + shown2.wide / (2 * half * view.aspect * hold.widest), back + shown2.tall / (2 * half * hold.tallest));
  return { x: (2 * hold.across - 1) * depth * half * view.aspect, y: (1 - 2 * hold.down) * depth * half, z: -depth, depth };
}
function shareOfView(view, p) {
  const half = Math.tan(view.fov * Math.PI / 360);
  const d = -p.z;
  return { across: (p.x / (d * half * view.aspect) + 1) / 2, down: (1 - p.y / (d * half)) / 2 };
}
var HELD_CLEAR = 8;
var HELD_NUDGE_MOST = 0.06;
var HELD_SMALLEST = 0.6;
function partOnView(view, hold, size, part) {
  const at = placeInView(view, hold, size);
  const [ax, ay, az] = hold.turn;
  let [x, y, z] = part;
  [x, y] = [x * Math.cos(az) - y * Math.sin(az), x * Math.sin(az) + y * Math.cos(az)];
  [x, z] = [x * Math.cos(ay) + z * Math.sin(ay), -x * Math.sin(ay) + z * Math.cos(ay)];
  [y, z] = [y * Math.cos(ax) - z * Math.sin(ax), y * Math.sin(ax) + z * Math.cos(ax)];
  return shareOfView(view, { x: at.x + x, y: at.y - size.tall / 2 + y, z: at.z + z });
}
function clearParts(view, hold, size, parts, covers) {
  const { width, height } = view;
  const near = covers.filter((c) => c.w > 0 && c.h > 0 && c.y < height && c.x < width && c.x + c.w > 0);
  if (!near.length || !parts.length || width <= 0 || height <= 0) return hold;
  const covered = (h) => parts.some((p) => {
    const s = partOnView(view, h, size, p);
    const x = s.across * width;
    const y = s.down * height;
    return near.some((c) => x > c.x - HELD_CLEAR && x < c.x + c.w + HELD_CLEAR && y > c.y - HELD_CLEAR && y < c.y + c.h + HELD_CLEAR);
  });
  if (!covered(hold)) return hold;
  const STEPS = 12;
  for (let k = 1; k <= STEPS; k++) {
    const up = { ...hold, down: hold.down - HELD_NUDGE_MOST * k / STEPS };
    if (!covered(up)) return up;
  }
  const lifted = { ...hold, down: hold.down - HELD_NUDGE_MOST };
  const topOf = (h) => Math.min(...parts.map((p) => partOnView(view, h, size, p).down));
  const top = topOf(lifted);
  let smaller = lifted;
  for (let k = 1; k <= 8; k++) {
    const share = 1 - (1 - HELD_SMALLEST) * k / 8;
    smaller = { ...lifted, widest: hold.widest * share, tallest: hold.tallest * share, depth: hold.depth / share };
    for (let i = 0; i < 3; i++) smaller = { ...smaller, down: smaller.down + (top - topOf(smaller)) };
    if (!covered(smaller)) return smaller;
  }
  return smaller;
}

// packages/sdk/src/item-light.ts
import * as THREE from "three";
var heldLitUniforms = {
  nswpAir: { value: new Float32Array(18) },
  nswpAirTurn: { value: new THREE.Matrix3() },
  nswpAirWay: { value: new THREE.Vector3(0, 1, 0) },
  nswpAirGlint: { value: new THREE.Color(0) },
  nswpAirOn: { value: 0 }
};
var heldLitAsked = false;
var HELD_LIT_PARS = `
uniform vec3 nswpAir[6];
uniform mat3 nswpAirTurn;
uniform vec3 nswpAirWay,nswpAirGlint;
uniform float nswpAirOn;
vec3 nswpAirAt(vec3 n){
	vec3 a=n*n;
	return a.x*nswpAir[n.x>0.?0:1]+a.y*nswpAir[n.y>0.?2:3]+a.z*nswpAir[n.z>0.?4:5];
}
`;
var HELD_LIT_MAIN = `
if(nswpAirOn>0.){
	mat3 nswpWorld=transpose(nswpAirTurn)*transpose(mat3(viewMatrix));
	float nswpFacing=saturate(dot(geometryNormal,geometryViewDir));
	vec3 nswpF0=mix(vec3(.04),diffuseColor.rgb,metalnessFactor);
	vec4 nswpR=roughnessFactor*vec4(-1.,-.0275,-.572,.022)+vec4(1.,.0425,1.04,-.04);
	float nswpA=min(nswpR.x*nswpR.x,exp2(-9.28*nswpFacing))*nswpR.x+nswpR.y;
	vec2 nswpAB=vec2(-1.04,1.04)*nswpA+nswpR.zw;
	vec3 nswpSeen=nswpAirAt(normalize(nswpWorld*reflect(-geometryViewDir,geometryNormal)));
	reflectedLight.indirectDiffuse=mix(reflectedLight.indirectDiffuse,nswpAirAt(normalize(nswpWorld*geometryNormal))*diffuseColor.rgb*(1.-metalnessFactor),nswpAirOn);
	reflectedLight.indirectSpecular=mix(reflectedLight.indirectSpecular,nswpSeen*(nswpF0*nswpAB.x+nswpAB.y),nswpAirOn);
	vec3 nswpTo=normalize((viewMatrix*vec4(nswpAirWay,0.)).xyz);
	float nswpUp=saturate(dot(geometryNormal,nswpTo));
	if(nswpUp>0.)reflectedLight.directSpecular+=nswpUp*nswpAirOn*PI*nswpAirGlint*BRDF_GGX(nswpTo,geometryViewDir,geometryNormal,material);
}
`;
var heldLitDone = /* @__PURE__ */ new WeakSet();
function takesItemLight(root) {
  root.traverse((o) => {
    const mesh = o;
    if (!mesh.isMesh) return;
    for (const m of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
      if (heldLitDone.has(m) || !m.isMeshStandardMaterial) continue;
      heldLitDone.add(m);
      const before = m.onBeforeCompile;
      const own = m.customProgramCacheKey !== THREE.Material.prototype.customProgramCacheKey && m.customProgramCacheKey;
      const key = () => own ? own.call(m) : before.toString();
      m.onBeforeCompile = (shader, renderer) => {
        before.call(m, shader, renderer);
        if (!heldLitAsked) return;
        Object.assign(shader.uniforms, heldLitUniforms);
        shader.fragmentShader = shader.fragmentShader.replace("void main() {", `${HELD_LIT_PARS}void main() {`).replace("#include <lights_fragment_end>", `#include <lights_fragment_end>
${HELD_LIT_MAIN}`);
      };
      m.customProgramCacheKey = () => heldLitAsked ? `${key()}|nswp-item-light` : key();
    }
  });
}
function itemLightNow() {
  if (!heldLitAsked || heldLitUniforms.nswpAirOn.value <= 0) return null;
  return heldLitUniforms.nswpAir.value.reduce((sum, x) => sum + x, 0) / 18;
}
function itemLight() {
  heldLitAsked = true;
  const u = heldLitUniforms;
  return {
    from: u.nswpAir.value,
    turn: u.nswpAirTurn.value,
    way: u.nswpAirWay.value,
    glint: u.nswpAirGlint.value,
    get on() {
      return u.nswpAirOn.value;
    },
    set on(value) {
      u.nswpAirOn.value = value;
    }
  };
}

// packages/sdk/src/item-store.ts
import { checkItemPicture, DEFAULT_RELAYS, ITEM_KIND as ITEM_KIND2, ITEM_THUMB_MOST, isTryingHost, isTryingItem, itemCoordinate, MODEL_BUDGET, parseItem as parseItem2, queryRelays, readGlb, SCRIPT_LIMITS, tryingItem, verifyEvent as verifyEvent2 } from "@nswp/core";

// packages/sdk/src/item-keep.ts
import { ITEM_KIND, parseItem, verifyEvent } from "@nswp/core";
var ITEM_KEEP_LIMITS = { notes: 600, stills: 400, files: 32e6 };
function noteFor(coordinate, note) {
  if (!note || typeof note !== "object" || !verifyEvent(note)) return false;
  const e = note;
  const [, maker, ...rest] = coordinate.split(":");
  if (e.kind !== ITEM_KIND || e.pubkey !== maker) return false;
  return parseItem(e)?.id === coordinate && e.tags.some((t) => t[0] === "d" && t[1] === rest.join(":"));
}
var keepInMemory = () => {
  const stores = { notes: /* @__PURE__ */ new Map(), stills: /* @__PURE__ */ new Map(), files: /* @__PURE__ */ new Map() };
  return {
    get: async (store, key) => stores[store].get(key) ?? null,
    put: async (store, entry) => void stores[store].set(entry.key, entry),
    remove: async (store, keys) => keys.forEach((k) => stores[store].delete(k)),
    list: async (store) => [...stores[store].values()].map(({ key, used, size }) => ({ key, used, size })),
    count: async (store) => stores[store].size,
    clear: async () => Object.values(stores).forEach((m) => m.clear())
  };
};
var ITEM_KEEP_DB = "nswp-items";
var ITEM_KEEP_FLAGS = { stills: "nswp-items:stills", files: "nswp-items:files" };
var ITEM_KEEP_USE = "use";
var ITEM_KEEP_FILE_TOUCH_MS = 10 * 6e4;
var ITEM_KEEP_STORES = ["notes", "stills", "files"];
var keepAsked = (req) => new Promise((ok, no) => (req.onsuccess = () => ok(req.result), req.onerror = () => no(req.error)));
async function keepInIndexedDb(factory) {
  if (!factory) return null;
  let db;
  try {
    db = await new Promise((ok, no) => {
      const req = factory.open(ITEM_KEEP_DB, 2);
      req.onupgradeneeded = () => {
        for (const name of ITEM_KEEP_STORES) {
          const store = req.result.objectStoreNames.contains(name) ? req.transaction.objectStore(name) : req.result.createObjectStore(name, { keyPath: "key" });
          if (!store.indexNames.contains(ITEM_KEEP_USE)) store.createIndex(ITEM_KEEP_USE, ["used", "size"]);
        }
      };
      req.onsuccess = () => ok(req.result);
      req.onerror = () => no(req.error);
      req.onblocked = () => no(new Error("blocked"));
    });
  } catch {
    return null;
  }
  const tx = (store, mode) => db.transaction(store, mode);
  return {
    get: async (store, key) => await keepAsked(tx(store, "readonly").objectStore(store).get(key)) ?? null,
    put: async (store, entry) => void await keepAsked(tx(store, "readwrite").objectStore(store).put(entry)),
    remove: async (store, keys) => {
      const t = tx(store, "readwrite");
      await Promise.all(keys.map((k) => keepAsked(t.objectStore(store).delete(k))));
    },
    // By the index's keys alone: no picture or file is read to be listed.
    list: (store) => new Promise((ok, no) => {
      const all = [];
      const req = tx(store, "readonly").objectStore(store).index(ITEM_KEEP_USE).openKeyCursor();
      req.onerror = () => no(req.error);
      req.onsuccess = () => {
        const at = req.result;
        if (!at) return ok(all);
        const [used, size] = at.key;
        all.push({ key: at.primaryKey, used, size });
        at.continue();
      };
    }),
    count: async (store) => await keepAsked(tx(store, "readonly").objectStore(store).count()),
    clear: async () => {
      const t = tx(ITEM_KEEP_STORES, "readwrite");
      await Promise.all(ITEM_KEEP_STORES.map((s) => keepAsked(t.objectStore(s).clear())));
    }
  };
}
function createItemKeep(o = {}) {
  const allowed = o.allowed ?? (() => true);
  const now = o.now ?? (() => Date.now());
  const ready = o.memory ? Promise.resolve(keepInMemory()) : keepInIndexedDb(globalThis.indexedDB).catch(() => null);
  const use = async (fn, otherwise) => {
    if (!allowed()) return otherwise;
    const b = await ready;
    if (!b) return otherwise;
    try {
      return await fn(b);
    } catch {
      return otherwise;
    }
  };
  const trim = async (b, store) => {
    if (store !== "files" && await b.count(store) <= ITEM_KEEP_LIMITS[store]) return;
    const all = (await b.list(store)).sort((x, y) => x.used - y.used);
    const most = ITEM_KEEP_LIMITS[store];
    const gone = [];
    if (store === "files") {
      let total = all.reduce((n, e) => n + e.size, 0);
      for (const e of all) {
        if (total <= most) break;
        gone.push(e.key);
        total -= e.size;
      }
    } else for (const e of all.slice(0, Math.max(0, all.length - most))) gone.push(e.key);
    if (gone.length) await b.remove(store, gone);
  };
  const read = (store, key) => use(async (b) => {
    const e = await b.get(store, key);
    if (!e) return null;
    if (store !== "files" || now() - e.used > ITEM_KEEP_FILE_TOUCH_MS) void b.put(store, { ...e, used: now() }).catch(() => {
    });
    return e.value;
  }, null);
  const write = (store, key, value, size) => use(async (b) => {
    await b.put(store, { key, value, used: now(), size });
    await trim(b, store);
    return true;
  }, false);
  const flags = { stills: o.memory ? false : null, files: o.memory ? false : null };
  const keptFlag = (store, to) => {
    if (to !== void 0) flags[store] = to;
    if (o.memory) return flags[store] === true;
    const key = ITEM_KEEP_FLAGS[store];
    try {
      if (to === true) globalThis.localStorage?.setItem(key, "1");
      else if (to === false) globalThis.localStorage?.removeItem(key);
      else flags[store] ??= globalThis.localStorage ? globalThis.localStorage.getItem(key) === "1" : true;
    } catch {
      flags[store] ??= true;
    }
    return flags[store] !== false;
  };
  const stillKey = (model, tints) => `${model}|${Object.entries(tints ?? {}).sort(([a], [b]) => a < b ? -1 : 1).map(([slot, color]) => `${slot}=${color}`).join(",")}`;
  return {
    async note(coordinate) {
      const kept = await read("notes", coordinate);
      return noteFor(coordinate, kept) ? kept : null;
    },
    async keepNote(coordinate, note) {
      if (note === null) return void await use((b) => b.remove("notes", [coordinate]), void 0);
      if (!noteFor(coordinate, note)) return;
      await write("notes", coordinate, note, 1);
    },
    async still(model, tints) {
      const kept = await read("stills", stillKey(model, tints));
      return typeof Blob !== "undefined" && kept instanceof Blob ? kept : null;
    },
    async keepStill(model, tints, picture) {
      if (await write("stills", stillKey(model, tints), picture, 1)) keptFlag("stills", true);
    },
    mayHaveStills: () => allowed() && keptFlag("stills"),
    async file(sha2562) {
      const kept = await read("files", sha2562);
      return kept instanceof Uint8Array ? kept : kept instanceof ArrayBuffer ? new Uint8Array(kept) : null;
    },
    async keepFile(sha2562, bytes) {
      if (bytes.length > ITEM_KEEP_LIMITS.files) return;
      if (await write("files", sha2562, bytes, bytes.length)) keptFlag("files", true);
    },
    mayHaveFiles: () => allowed() && keptFlag("files"),
    async clear() {
      keptFlag("stills", false);
      keptFlag("files", false);
      const b = await ready;
      await b?.clear().catch(() => {
      });
    }
  };
}

// packages/sdk/src/item-store.ts
var ITEM_BUDGET = {
  ...MODEL_BUDGET,
  /** The most one of an item's sounds may weigh, in bytes. */
  sound: 15e4,
  /** The most an item's own small picture (`thumb`) may weigh, in bytes: shown only until its model is drawn. */
  thumb: ITEM_THUMB_MOST
};
var ITEMS_KEY = "nswp:items";
var watchers = /* @__PURE__ */ new Set();
var shown = null;
var keep = (on) => {
  try {
    if (on) globalThis.localStorage?.removeItem(ITEMS_KEY);
    else globalThis.localStorage?.setItem(ITEMS_KEY, "off");
  } catch {
  }
};
function showsItems() {
  if (shown !== null) return shown;
  const came = arrivedSettings().items;
  let kept = null;
  try {
    kept = globalThis.localStorage?.getItem(ITEMS_KEY) ?? null;
  } catch {
  }
  shown = came ?? kept !== "off";
  if (came !== void 0) keep(shown);
  reportSettings("items", () => ({ items: showsItems() }), (now) => void (now.items !== void 0 && now.items !== shown && setShowsItems(now.items)));
  return shown;
}
function setShowsItems(on) {
  showsItems();
  shown = on;
  keep(on);
  for (const fn of watchers) fn();
}
function onItemsChange(fn) {
  watchers.add(fn);
  return () => void watchers.delete(fn);
}
var pageKeep = null;
function pageItemKeep() {
  if (!pageKeep) {
    pageKeep = createItemKeep({ allowed: () => showsItems() });
    onItemsChange(() => void (!showsItems() && pageKeep?.clear()));
    if (!showsItems()) void pageKeep.clear();
  }
  return pageKeep;
}
var ITEM_ASK_AGAIN = { ms: 5e3, times: 2, hold: NO_ANSWER_HOLD };
var AGAIN_MS = 4e3;
var ITEM_ASK_TOGETHER = 8;
var ITEM_ASK_WAIT_MS = 16;
var KEPT_FILE_GRACE_MS = 1500;
async function keptFileHash(bytes) {
  try {
    const subtle = globalThis.crypto?.subtle;
    if (subtle) return bytesToHex(new Uint8Array(await subtle.digest("SHA-256", bytes)));
  } catch {
  }
  return bytesToHex(sha256(bytes));
}
function createItemStore(opts = {}) {
  const query = opts.query ?? queryRelays;
  const now = opts.now ?? (() => Date.now());
  const viewer = opts.viewer ?? (() => arrival.identity()?.pubkey ?? null);
  const hosts = { ...opts.relays ? { relays: opts.relays } : {}, query, now };
  const refused = /* @__PURE__ */ new Set();
  const faults = /* @__PURE__ */ new Map();
  const askedBy = /* @__PURE__ */ new Map();
  const askedFor = (sha, coordinate) => {
    if (!coordinate) return;
    let by = askedBy.get(sha);
    if (!by) askedBy.set(sha, by = /* @__PURE__ */ new Set());
    by.add(coordinate);
  };
  const described = /* @__PURE__ */ new Map();
  const settled = /* @__PURE__ */ new Map();
  const usual = opts.relays ?? DEFAULT_RELAYS;
  const isFor = (a, e) => e.kind === ITEM_KIND2 && e.pubkey === a.maker && e.tags.some((t) => t[0] === "d" && t[1] === a.d);
  let asks = [];
  const askTogether = () => {
    const all = asks;
    asks = [];
    for (let i = 0; i < all.length; i += ITEM_ASK_TOGETHER) {
      const group = all.slice(i, i + ITEM_ASK_TOGETHER);
      const filters = group.map((a) => ({ kinds: [ITEM_KIND2], authors: [a.maker], "#d": [a.d], limit: 4 }));
      askWell(filters.length === 1 ? filters[0] : filters, {
        own: [],
        usual,
        query,
        timeoutMs: 4e3,
        now,
        onEvent: (e) => {
          for (const a of group) if (isFor(a, e)) a.heard(e);
        }
      }).then(
        (got) => {
          for (const a of group) a.ok({ events: got.events.filter((e) => isFor(a, e)), relays: got.relays });
        },
        (err) => {
          for (const a of group) a.no(err);
        }
      );
    }
  };
  const askItem = (maker, d, heard) => new Promise((ok, no) => {
    asks.push({ maker, d, heard, ok, no });
    if (asks.length === 1) setTimeout(askTogether, ITEM_ASK_WAIT_MS);
  });
  const keep2 = opts.keep === void 0 ? pageItemKeep() : opts.keep;
  const host = opts.host ?? (() => typeof location === "undefined" ? "" : location.hostname);
  const tried = /* @__PURE__ */ new Map();
  if (opts.trying?.length && isTryingHost(host())) {
    for (const input of opts.trying) {
      const item = tryingItem(input);
      if (item && !tried.has(item.id)) tried.set(item.id, item);
    }
  }
  const ownFiles = /* @__PURE__ */ new Map();
  for (const item of tried.values()) {
    const named = [item.model, item.thumb, item.script, ...Object.values(item.sounds), ...item.sends.map((x) => x.model)];
    for (const f of named) {
      try {
        const u = f && new URL(f.url);
        if (f && u && u.hostname === host()) ownFiles.set(`${f.sha256} ${f.url}`, `${u.pathname}${u.search}`);
      } catch {
      }
    }
  }
  const newest = /* @__PURE__ */ new Map();
  const changes = /* @__PURE__ */ new Set();
  const readers = /* @__PURE__ */ new Set();
  const changed = (coordinate) => {
    for (const fn of [...changes]) {
      try {
        fn(coordinate);
      } catch {
      }
    }
  };
  const take = (coordinate, note, fromKeep = false) => {
    if (!noteFor(coordinate, note)) return false;
    const had = newest.get(coordinate);
    if (had && (note.created_at < had.created_at || note.created_at === had.created_at && note.id >= had.id)) return false;
    const item = parseItem2(note);
    if (!item || item.id !== coordinate) return false;
    newest.set(coordinate, note);
    settled.set(coordinate, item);
    for (const fn of [...readers]) fn(item);
    if (!fromKeep) void keep2?.keepNote(coordinate, note);
    return true;
  };
  const files = /* @__PURE__ */ new Map();
  const models = /* @__PURE__ */ new Map();
  const forgetSoon = (kept, key, asked) => {
    setTimeout(() => {
      if (kept.get(key) === asked) kept.delete(key);
    }, AGAIN_MS);
  };
  const keptFile = async (sha, most) => {
    if (!keep2 || !showsItems() || !keep2.mayHaveFiles()) return null;
    let late;
    const bytes = await Promise.race([keep2.file(sha).catch(() => null), new Promise((ok) => late = setTimeout(() => ok(null), KEPT_FILE_GRACE_MS))]);
    clearTimeout(late);
    return bytes && bytes.length <= most && await keptFileHash(bytes) === sha ? bytes : null;
  };
  const file = (named, most, coordinate) => {
    askedFor(named.sha256, coordinate);
    let got = files.get(named.sha256);
    if (!got) {
      const fetchBytes = opts.fetchBytes ? { fetchBytes: opts.fetchBytes } : {};
      const ownAt = ownFiles.get(`${named.sha256} ${named.url}`);
      const asking = (ownAt ? fetchAtByHash(named.sha256, ownAt, { most, ...fetchBytes }) : fetchByHashSaying(named.sha256, named.url, { most, viewer: viewer(), hosts, ...fetchBytes })).then(({ bytes, wrong, fault }) => {
        if (bytes) {
          refused.delete(named.sha256);
          faults.delete(named.sha256);
        } else {
          if (fault) faults.set(named.sha256, fault);
          if (fault?.cause === "elsewhere") refused.add(named.sha256);
          else if (!wrong) forgetSoon(files, named.sha256, asking);
        }
        return bytes;
      }).catch(() => (forgetSoon(files, named.sha256, asking), null));
      got = asking;
      files.set(named.sha256, got);
    }
    return got;
  };
  onFileHostsChange(() => {
    const tell = /* @__PURE__ */ new Set();
    for (const sha of refused) {
      files.delete(sha);
      models.delete(sha);
      faults.delete(sha);
      for (const c of askedBy.get(sha) ?? []) tell.add(c);
    }
    refused.clear();
    for (const c of tell) changed(c);
  });
  const again = /* @__PURE__ */ new Map();
  const notFound = createNoAnswer(now, ITEM_ASK_AGAIN.hold);
  const askAgain = (coordinate) => {
    const n = (again.get(coordinate) ?? 0) + 1;
    if (n > ITEM_ASK_AGAIN.times) return;
    again.set(coordinate, n);
    setTimeout(() => {
      if (settled.get(coordinate) || !showsItems()) return;
      if (notFound.has(coordinate) && !notFound.asking(coordinate)) {
        described.delete(coordinate);
        notFound.ask(coordinate);
      }
      void self.describe(coordinate).then((found) => found && changed(coordinate));
    }, ITEM_ASK_AGAIN.ms * n);
  };
  let self;
  return self = {
    describe(coordinateIn) {
      const coordinate = itemCoordinate(coordinateIn);
      if (!coordinate) return Promise.resolve(null);
      if (isTryingItem(coordinate)) {
        const item = tried.get(coordinate) ?? null;
        if (item) for (const fn of [...readers]) fn(item);
        return Promise.resolve(item);
      }
      if (notFound.due(coordinate)) {
        described.delete(coordinate);
        notFound.ask(coordinate);
      }
      let found = described.get(coordinate);
      if (!found) {
        const [, maker, ...rest] = coordinate.split(":");
        found = (async () => {
          let answered = false;
          let first = () => {
          };
          const firstCame = new Promise((ok) => first = ok);
          const heard = (e, fromKeep = false) => {
            if (!take(coordinate, e, fromKeep)) return;
            if (answered) changed(coordinate);
            answered = true;
            first(settled.get(coordinate) ?? null);
          };
          const kept = keep2 && showsItems() ? keep2.note(coordinate).then((note) => !!note && (heard(note, true), true), () => false) : Promise.resolve(false);
          const asking = Promise.all([
            // The first valid note is taken the moment it comes; the rest are heard out for a newer one.
            askItem(maker, rest.join(":"), (e) => heard(e)),
            // A kept note its maker has since deleted (kind 5 naming it) is dropped: asked only where one was kept.
            kept.then((was) => was ? askWell({ kinds: [5], authors: [maker], "#a": [coordinate], limit: 4 }, { own: [], usual, query, timeoutMs: 4e3, now }).catch(() => null) : null)
          ]).then(([got, deletions]) => {
            for (const e of got.events) heard(e);
            const note = newest.get(coordinate);
            const gone = note && (deletions?.events ?? []).some((d) => d.kind === 5 && d.pubkey === maker && verifyEvent2(d) && d.created_at >= note.created_at && d.tags.some((t) => t[0] === "a" && t[1] === coordinate));
            if (gone) {
              newest.delete(coordinate);
              settled.set(coordinate, null);
              void keep2?.keepNote(coordinate, null);
              changed(coordinate);
            }
            return settled.get(coordinate) ?? null;
          }).catch(() => settled.get(coordinate) ?? null);
          const item = await Promise.race([firstCame, asking]);
          answered = true;
          return item;
        })().then((item) => {
          if (!settled.has(coordinate)) settled.set(coordinate, item);
          if (!item) {
            notFound.noAnswer(coordinate);
            askAgain(coordinate);
          } else {
            again.delete(coordinate);
            notFound.forget(coordinate);
          }
          return item;
        });
        described.set(coordinate, found);
      }
      return found;
    },
    known: (coordinateIn) => {
      const coordinate = itemCoordinate(coordinateIn);
      return isTryingItem(coordinate) ? tried.get(coordinate) ?? null : settled.get(coordinate) ?? null;
    },
    note: (coordinateIn) => {
      const coordinate = itemCoordinate(coordinateIn);
      return isTryingItem(coordinate) ? null : newest.get(coordinate) ?? null;
    },
    trying: () => [...tried.values()],
    lookAgain(coordinates) {
      for (const c of coordinates) {
        const coordinate = itemCoordinate(c);
        if (!coordinate || !notFound.has(coordinate) || notFound.asking(coordinate)) continue;
        if (!settled.get(coordinate)) described.delete(coordinate);
        notFound.forget(coordinate);
        again.delete(coordinate);
        void self.describe(coordinate).then((found) => found && changed(coordinate));
      }
    },
    onChange(fn) {
      changes.add(fn);
      return () => void changes.delete(fn);
    },
    onRead(fn) {
      for (const item of settled.values()) if (item) fn(item);
      readers.add(fn);
      return () => void readers.delete(fn);
    },
    modelBytes(named) {
      if (!showsItems()) return Promise.resolve(null);
      askedFor(named.model.sha256, named.id);
      let got = models.get(named.model.sha256);
      if (!got) {
        const sha = named.model.sha256;
        const coordinate = named.id;
        const asking = keptFile(sha, ITEM_BUDGET.bytes).then(async (kept) => {
          const bytes = kept ?? await file(named.model, ITEM_BUDGET.bytes, coordinate);
          const read = bytes ? readGlb(bytes) : null;
          if (!bytes && !refused.has(sha)) forgetSoon(models, sha, asking);
          if (!bytes || !read?.ok) return null;
          if (!kept) void keep2?.keepFile(sha, bytes).catch(() => {
          });
          return { bytes, count: read.count };
        });
        got = asking;
        models.set(named.model.sha256, got);
      }
      return got;
    },
    async sound(item, name) {
      const named = item.sounds[name];
      return named && showsItems() ? file(named, ITEM_BUDGET.sound, item.id) : null;
    },
    async thumb(item) {
      if (!item.thumb || !showsItems()) return null;
      const bytes = await file(item.thumb, ITEM_BUDGET.thumb, item.id);
      return bytes && checkItemPicture(bytes, item.thumb.sha256).ok ? bytes : null;
    },
    elsewhere: (item) => [item.model, item.script].some((f) => !!f && refused.has(f.sha256)),
    fault: (item) => [item.model, item.script].map((f) => f ? faults.get(f.sha256) : void 0).find((f) => !!f) ?? null,
    async script(item) {
      if (!item.script || !showsItems()) return null;
      const bytes = await file(item.script, SCRIPT_LIMITS.bytes, item.id);
      try {
        return bytes ? new TextDecoder("utf-8", { fatal: true }).decode(bytes) : null;
      } catch {
        return null;
      }
    }
  };
}

// packages/sdk/src/hold.ts
import { canBeWorn, cleanItemsRule, itemAllowed, ITEM_REFUSED_WORDS } from "@nswp/core";
var SCRIPT_KEPT = "nswp:item-scripts";
function scriptAllowed(sha2562) {
  try {
    return JSON.parse(globalThis.localStorage?.getItem(SCRIPT_KEPT) ?? "[]").includes(sha2562);
  } catch {
    return false;
  }
}
function allowScript(sha2562) {
  try {
    const kept = JSON.parse(globalThis.localStorage?.getItem(SCRIPT_KEPT) ?? "[]").filter((x) => typeof x === "string" && x !== sha2562);
    globalThis.localStorage?.setItem(SCRIPT_KEPT, JSON.stringify([...kept, sha2562].slice(-64)));
  } catch {
  }
}
var HOLD_AGAIN = "Press Hold again to let it.";
var shortTitle = (title) => title.length > 18 ? `${title.slice(0, 17).trimEnd()}\u2026` : title;
function mayHold(described, o) {
  if (cleanItemsRule(o.rule) === "none") return { ok: false, said: "Nothing carried is drawn or works in this place." };
  if (!showsItems()) return { ok: false, said: "You have items turned off. Turn them on to hold one." };
  if (!described) return { ok: false, said: "That item's description couldn't be found." };
  if (!itemAllowed({ items: o.rule, ...o.lists }, described)) return { ok: false, said: `${described.title}: ${ITEM_REFUSED_WORDS}.` };
  if (!(described.behaviors.includes("holdable") || described.fits.includes("hand-right") || described.fits.includes("hand-left"))) return { ok: false, said: `${described.title} isn't something to hold.` };
  if (o.guest && o.guestItems === false) return { ok: false, said: "Guests can't use items in this world. Secure your account to use them here." };
  if (o.guest && !described.guests) return { ok: false, said: `${described.title} isn't for guests. Secure your account to use it.` };
  if (described.use === "granted") return { ok: false, said: `${described.title} has to be granted by its maker, which can't be checked here yet.` };
  if (described.script && o.scripts && !scriptAllowed(described.script.sha256)) {
    if (o.asked.sha !== described.script.sha256) {
      o.asked.sha = described.script.sha256;
      return { ok: false, said: `${shortTitle(described.title)} runs its maker's code (${described.maker.slice(0, 8)}\u2026), shut away from your account. ${HOLD_AGAIN}` };
    }
    allowScript(described.script.sha256);
  }
  return { ok: true };
}
function mayWear(described, o) {
  if (cleanItemsRule(o.rule) === "none") return { ok: false, said: "Nothing carried is drawn or worn in this place." };
  if (!showsItems()) return { ok: false, said: "You have items turned off. Turn them on to wear one." };
  if (!described) return { ok: false, said: "That item's description couldn't be found." };
  if (!itemAllowed({ items: o.rule, ...o.lists }, described)) return { ok: false, said: `${described.title}: ${ITEM_REFUSED_WORDS}.` };
  if (!canBeWorn(described)) return { ok: false, said: `${described.title} isn't something to wear.` };
  if (o.guest && o.guestItems === false) return { ok: false, said: "Guests can't use items in this world. Secure your account to use them here." };
  if (o.guest && !described.guests) return { ok: false, said: `${described.title} isn't for guests. Secure your account to use it.` };
  if (described.use === "granted") return { ok: false, said: `${described.title} has to be granted by its maker, which can't be checked here yet.` };
  return { ok: true };
}

// packages/sdk/src/paint-health.ts
var HEALTH_WARN = "#ff5d52";
var paintHealth = (g, w, h, o) => {
  const low = o.value <= Math.ceil(o.full / 3);
  const ink = o.down || low ? HEALTH_WARN : o.accent;
  g.fillStyle = "rgba(10,12,16,0.8)";
  g.beginPath();
  g.roundRect(1.5, 1.5, w - 3, h - 3, (h - 3) / 2);
  g.fill();
  g.globalAlpha = 0.5;
  g.strokeStyle = ink;
  g.lineWidth = 2.5;
  g.stroke();
  g.globalAlpha = 1;
  let x0 = h * 0.42;
  if (o.heart !== false) {
    const [cx, cy, r] = [h * 0.56, h * 0.47, h * 0.13];
    g.fillStyle = ink;
    g.beginPath();
    g.arc(cx - r, cy, r, Math.PI, 0);
    g.arc(cx + r, cy, r, Math.PI, 0);
    g.lineTo(cx, cy + r * 2.5);
    g.closePath();
    g.fill();
    x0 = h * 1.02;
  }
  const x1 = w - h * 0.42;
  if (o.down) {
    g.fillStyle = HEALTH_WARN;
    g.font = `600 ${Math.round(h * 0.42)}px system-ui, sans-serif`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("Tagged out", (x0 + x1) / 2, h / 2 + 1, x1 - x0);
    return;
  }
  const gap = h * 0.11;
  const each = (x1 - x0 - gap * (o.full - 1)) / o.full;
  const [top, tall] = [h * 0.3, h * 0.4];
  for (let i = 0; i < o.full; i++) {
    const x = x0 + i * (each + gap);
    g.fillStyle = "rgba(255,255,255,0.14)";
    g.beginPath();
    g.roundRect(x, top, each, tall, tall / 3);
    g.fill();
    const part = i < o.value ? 1 : i === o.value ? Math.max(0, Math.min(1, o.growing ?? 0)) : 0;
    if (part <= 0) continue;
    g.globalAlpha = i < o.value ? 1 : 0.55;
    g.fillStyle = ink;
    g.beginPath();
    g.roundRect(x, top, Math.max(tall / 2, each * part), tall, tall / 3);
    g.fill();
    g.globalAlpha = 1;
  }
};

// packages/sdk/src/item-box.ts
import { cleanAsk, createRate, ITEM_ASKS } from "@nswp/core";
function runInBox(script, on, opts = {}) {
  if (typeof document === "undefined") return Promise.resolve(null);
  return new Promise((resolve) => {
    const frame = document.createElement("iframe");
    frame.setAttribute("sandbox", "allow-scripts");
    frame.setAttribute("aria-hidden", "true");
    frame.tabIndex = -1;
    frame.style.cssText = "position:absolute;width:0;height:0;border:0;visibility:hidden";
    frame.src = opts.url ?? new URL("item-box.html", document.baseURI).href;
    const gates = Object.fromEntries(Object.entries(ITEM_ASKS).map(([name, g]) => [name, createRate(g.burst, g.perSecond)]));
    let running = false;
    let over = false;
    let began = 0;
    let ticking;
    const say = (m) => frame.contentWindow?.postMessage({ nswpItemBox: 1, ...m }, "*");
    const end = (why) => {
      if (over) return;
      over = true;
      const was = running;
      running = false;
      clearInterval(ticking);
      clearTimeout(giveUp);
      removeEventListener("message", heard);
      frame.remove();
      if (was) on.stopped?.(why);
      else resolve(null);
    };
    const run = {
      tell(event, arg) {
        if (running) say({ t: "event", name: event, ...arg === void 0 ? {} : { arg } });
      },
      stop: () => end("asked"),
      get running() {
        return running;
      }
    };
    const heard = (e) => {
      if (e.source !== frame.contentWindow) return;
      const m = e.data;
      if (!m || m.nswpItemBox !== 1) return;
      if (m.t === "ready") say({ t: "run", script });
      else if (m.t === "started" && !running && !over) {
        running = true;
        began = performance.now();
        clearTimeout(giveUp);
        ticking = setInterval(() => run.tell("tick", Math.round(performance.now() - began)), 100);
        resolve(run);
      } else if (m.t === "ask" && running) {
        const ask = cleanAsk(m.name, m.args);
        if (ask && gates[ask.ask].take(performance.now())) on.ask(ask);
      } else if (m.t === "stopped") end(String(m.why ?? "stopped"));
      else if (m.t === "error" && !running) end("failed");
    };
    addEventListener("message", heard);
    const giveUp = setTimeout(() => end("no box"), opts.startMs ?? 5e3);
    frame.addEventListener("error", () => end("no box"));
    document.body.append(frame);
  });
}

export {
  onSceneFrame,
  onSceneFrameLast,
  sceneFrames,
  onSceneFrameEnd,
  onSceneDrawn,
  HELD_HOLD,
  HELD_HOLD_SHOULDER,
  atShoulder,
  heldCounter,
  HELD_HOLD_TOUCH,
  heldSize,
  placeInView,
  HELD_NUDGE_MOST,
  HELD_SMALLEST,
  partOnView,
  clearParts,
  takesItemLight,
  itemLightNow,
  itemLight,
  ITEM_BUDGET,
  showsItems,
  setShowsItems,
  onItemsChange,
  pageItemKeep,
  createItemStore,
  scriptAllowed,
  allowScript,
  HOLD_AGAIN,
  shortTitle,
  mayHold,
  mayWear,
  paintHealth,
  runInBox
};
