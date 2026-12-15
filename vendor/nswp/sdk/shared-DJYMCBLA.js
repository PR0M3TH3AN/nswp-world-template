// packages/sdk/src/dialogue.ts
var emptyStory = () => ({
  flags: {},
  attitude: {},
  saw: [],
  visited: [],
  chosen: [],
  quest: {}
});
function memoryStore() {
  const stories = /* @__PURE__ */ new Map();
  const shared = /* @__PURE__ */ new Map();
  return {
    load: (w, v) => structuredClone(stories.get(`${w}/${v}`) ?? null),
    save: (w, v, s) => void stories.set(`${w}/${v}`, structuredClone(s)),
    loadShared: (w) => ({ ...shared.get(w) ?? {} }),
    saveShared: (w, f) => void shared.set(w, { ...f })
  };
}
async function savedStories(saves, o = {}) {
  const slot = o.slot ?? "story";
  const every = o.everyMs ?? 6e4;
  let kept = { v: 1, stories: {}, shared: {} };
  try {
    const got = await saves.load(slot);
    const read = got ? JSON.parse(got.data) : null;
    if (read && read.v === 1 && read.stories && typeof read.stories === "object")
      kept = { v: 1, stories: read.stories, shared: read.shared && typeof read.shared === "object" ? read.shared : {} };
  } catch {
  }
  let dirty = false;
  let last = -Infinity;
  let timer = null;
  let writing = Promise.resolve(null);
  const write = () => {
    if (timer) clearTimeout(timer);
    timer = null;
    if (!dirty) return writing.then(() => null);
    dirty = false;
    last = Date.now();
    const done = saves.save(JSON.stringify(kept), slot).catch(() => null);
    writing = writing.then(() => done);
    return done;
  };
  const changed = () => {
    dirty = true;
    if (timer) return;
    const wait = Math.max(0, last + every - Date.now());
    timer = setTimeout(() => void write(), wait);
    timer.unref?.();
  };
  const page = o.page !== void 0 ? o.page : typeof window !== "undefined" ? window : null;
  const gone = () => void write();
  const hidden = () => {
    if (typeof document === "undefined" || document.visibilityState === "hidden") void write();
  };
  page?.addEventListener("pagehide", gone);
  page?.addEventListener("visibilitychange", hidden);
  return {
    load: (w) => {
      const s = kept.stories[w];
      return s && typeof s === "object" ? { ...emptyStory(), ...structuredClone(s) } : null;
    },
    save: (w, _v, s) => {
      kept.stories[w] = structuredClone(s);
      changed();
    },
    loadShared: (w) => o.shared ? o.shared.loadShared(w) : { ...kept.shared[w] ?? {} },
    saveShared: (w, f) => {
      if (o.shared) return o.shared.saveShared(w, f);
      kept.shared[w] = { ...f };
      changed();
    },
    flush: write,
    dispose: () => {
      page?.removeEventListener("pagehide", gone);
      page?.removeEventListener("visibilitychange", hidden);
      return write();
    }
  };
}
var ID = /^[a-z][a-z0-9-]{0,39}$/;
var words = (v, most = 400) => typeof v === "string" && v.trim().length > 0 && v.length <= most;
function checkCond(c, at, o, out) {
  if (!c || typeof c !== "object") return void out.push(`${at}: a condition`);
  const x = c;
  const keys = Object.keys(x).filter(
    (k2) => k2 !== "is" && k2 !== "grade" && k2 !== "from"
  );
  if (keys.length !== 1)
    return void out.push(
      `${at}: one of flag, attitude, state, saw, visited, carries, achievement`
    );
  const k = keys[0];
  if (x.grade !== void 0 && x.grade !== "claimed" && x.grade !== "granted")
    out.push(`${at} grade: "claimed" or "granted"`);
  if (k === "carries" || k === "achievement") {
    if (!words(x[k], 200)) out.push(`${at} ${k}: what it names`);
    if (k === "achievement" && !(o.takesFrom ?? []).includes(String(x.from)))
      out.push(
        `${at} achievement: from "${String(x.from)}", a world the conversation does not take achievements from`
      );
  } else if (k === "flag" || k === "saw" || k === "visited") {
    if (!words(x[k], 80)) out.push(`${at} ${k}: a name`);
    if (k === "visited" && typeof x[k] === "string" && !x[k].includes("/") && !o.points.includes(x[k]))
      out.push(`${at} visited: "${String(x[k])}" is not a point here`);
  } else if (k === "attitude") {
    const a = x.attitude;
    if (!a || typeof a !== "object" || a.atLeast === void 0 && a.atMost === void 0)
      out.push(`${at} attitude: atLeast and/or atMost`);
  } else if (k === "state") {
    const s = x.state;
    if (!s || typeof s.thing !== "string" || typeof s.key !== "string" || typeof s.is !== "string")
      out.push(`${at} state: {thing, key, is}`);
    else if (o.things && !o.things.includes(s.thing))
      out.push(`${at} state: "${s.thing}" is not a thing here`);
  } else out.push(`${at}: "${k}" is not a condition`);
}
function checkEffect(e, at, o, out) {
  if (!e || typeof e !== "object") return void out.push(`${at}: an effect`);
  const x = e;
  if ("set" in x) {
    if (!words(x.set, 80)) out.push(`${at} set: a flag's name`);
  } else if ("attitude" in x) {
    if (typeof x.attitude !== "number" || Math.abs(x.attitude) > 10)
      out.push(`${at} attitude: a change from -10 to 10`);
  } else if ("quest" in x) {
    if (!words(x.quest, 80) || !words(x.line, 200))
      out.push(`${at} quest: an id and a line for the visitor`);
  } else if ("order" in x) {
    if (!words(x.order, 200)) out.push(`${at} order: words`);
  } else if ("play" in x) {
    if (typeof x.play !== "string" || !(o.scenes ?? []).includes(x.play))
      out.push(`${at} play: "${String(x.play)}" is not a scene the host gave`);
  } else out.push(`${at}: one of set, attitude, quest, order, play`);
}
function checkConversation(input, o = {}) {
  if (!input || typeof input !== "object") return ["not an object"];
  const c = input;
  const out = [];
  if (typeof c.id !== "string" || !ID.test(c.id))
    out.push("id: lower-case letters, digits and hyphens");
  if (!words(c.speaker, 60)) out.push("speaker: a name");
  if (c.attitude !== void 0 && (typeof c.attitude !== "number" || Math.abs(c.attitude) > 10))
    out.push("attitude: from -10 to 10");
  if (c.unmatched !== void 0 && !words(c.unmatched))
    out.push("unmatched: a line");
  const nodes = c.nodes;
  if (!nodes || typeof nodes !== "object" || !Object.keys(nodes).length)
    return [...out, "nodes: at least one point"];
  const points = Object.keys(nodes);
  const takesFrom = Array.isArray(c.takesFrom) ? c.takesFrom : [];
  const opts = { ...o, points, takesFrom };
  for (const id of points)
    if (!ID.test(id))
      out.push(`point "${id}": lower-case letters, digits and hyphens`);
  if (typeof c.start !== "string" || !points.includes(c.start))
    out.push("start: one of its points");
  const reach = /* @__PURE__ */ new Set();
  for (const [id, raw] of Object.entries(nodes)) {
    const n = raw;
    const at = `point "${id}"`;
    if (typeof n.says === "string") {
      if (!words(n.says)) out.push(`${at} says: a line`);
    } else if (Array.isArray(n.says) && n.says.length) {
      n.says.forEach((v, i) => {
        const s = v;
        if (!words(s?.text)) out.push(`${at} says[${i}]: a line`);
        (s?.when ?? []).forEach(
          (w, j) => checkCond(w, `${at} says[${i}] when[${j}]`, opts, out)
        );
      });
      const last = n.says[n.says.length - 1];
      if (last?.when?.length)
        out.push(`${at} says: its last line needs no condition`);
    } else out.push(`${at} says: a line, or lines with conditions`);
    (n.do ?? []).forEach(
      (e, i) => checkEffect(e, `${at} do[${i}]`, opts, out)
    );
    const options = n.options ?? [];
    if (!Array.isArray(options)) out.push(`${at} options: a list`);
    let always = false;
    options.forEach((raw2, i) => {
      const op = raw2;
      const oat = `${at} option ${i + 1}`;
      if (!words(op?.say, 200)) out.push(`${oat} say: the visitor's words`);
      if (typeof op?.to !== "string" || op.to !== "end" && !points.includes(op.to))
        out.push(`${oat} to: a point here, or "end"`);
      else if (op.to !== "end") reach.add(op.to);
      (op?.when ?? []).forEach(
        (w, j) => checkCond(w, `${oat} when[${j}]`, opts, out)
      );
      (op?.do ?? []).forEach(
        (e, j) => checkEffect(e, `${oat} do[${j}]`, opts, out)
      );
      if (!op?.when?.length && !op?.once)
        always = true;
    });
    if (options.length && !always)
      out.push(
        `${at}: every option could be hidden, a dead end; give one with no condition`
      );
  }
  if (typeof c.start === "string") reach.add(c.start);
  for (const id of points)
    if (!reach.has(id)) out.push(`point "${id}": nothing leads to it`);
  return out;
}
var STOP = /* @__PURE__ */ new Set([
  "a",
  "an",
  "the",
  "i",
  "you",
  "me",
  "my",
  "to",
  "of",
  "is",
  "it",
  "do",
  "please",
  "and",
  "can",
  "could",
  "would",
  "what",
  "s"
]);
var tokens = (s) => s.toLowerCase().replace(/[^a-z0-9' ]+/g, " ").split(/\s+/).map((w) => w.replace(/'s?$/, "")).filter((w) => w && !STOP.has(w));
function matchOption(said, options) {
  const mine = new Set(tokens(said));
  if (!mine.size) return null;
  const scored = options.map((o, i) => {
    const theirs = tokens(o);
    const shared = theirs.filter((w) => mine.has(w)).length;
    return {
      i,
      score: theirs.length ? shared / Math.sqrt(theirs.length * mine.size) : 0
    };
  });
  scored.sort((a, b) => b.score - a.score);
  const [best, next] = scored;
  if (!best || best.score < 0.34) return null;
  if (next && best.score - next.score < 0.1) return null;
  return best.i;
}
var meets = (have, want = "claimed") => have !== null && (want === "claimed" || have === "granted");
var DialogueRunner = class {
  constructor(conversation, host) {
    this.conversation = conversation;
    this.host = host;
    this.story = host.store.load(host.world, host.visitor) ?? emptyStory();
    this.shared = host.store.loadShared(host.world);
  }
  conversation;
  host;
  story;
  shared;
  point = null;
  shown = [];
  /** Where it is, or null when not talking. */
  get at() {
    return this.point;
  }
  /** How the character feels about the visitor. */
  get attitude() {
    return this.story.attitude[this.conversation.id] ?? this.conversation.attitude ?? 0;
  }
  /** The visitor's quest log, open lines first. */
  get quest() {
    return Object.entries(this.story.quest).map(([id, q]) => ({ id, ...q })).sort((a, b) => Number(a.done) - Number(b.done));
  }
  /** A copy of the visitor's story here. */
  get saved() {
    return structuredClone(this.story);
  }
  /** The world saw the visitor do something ("served:tea"). */
  note(event) {
    this.reload();
    if (!this.story.saw.includes(event)) {
      this.story.saw.push(event);
      this.keep();
    }
  }
  /** Opens the conversation at its start. */
  open() {
    this.reload();
    return this.go(this.conversation.start);
  }
  /** The visitor picks an option shown; null when the conversation ends. */
  choose(index) {
    const op = this.shown[index];
    if (!op || this.point === null)
      return this.point === null ? null : this.view();
    if (op.once)
      this.story.chosen.push(
        `${this.conversation.id}/${this.point}/${this.indexOf(op)}`
      );
    this.apply(op.do ?? []);
    if (op.to === "end") {
      this.point = null;
      this.shown = [];
      this.keep();
      return null;
    }
    return this.go(op.to);
  }
  /** The visitor's own words, matched to an option shown; else the unmatched line, and nothing changes. */
  answer(words2) {
    if (this.point === null) return null;
    const i = matchOption(
      words2,
      this.shown.map((o) => o.say)
    );
    if (i === null) {
      this.host.say(this.conversation.unmatched ?? "Sorry, what was that?");
      return this.view();
    }
    return this.choose(i);
  }
  /**
   * The visitor's own words, at any tier (D148): the free matcher first;
   * where it cannot place them and there is a voice, the voice is asked
   * which shown option they meant, by its number; meaning none, a reply in
   * character that changes nothing. With no voice, as `answer`.
   */
  async answerFreely(words2) {
    if (this.point === null) return null;
    this.heard = words2;
    const shown = this.shown.map((o) => o.say);
    const free = matchOption(words2, shown);
    if (free !== null) return this.choose(free);
    const v = this.host.voice;
    if (!v) return this.answer(words2);
    const at = this.point;
    const picked = await this.timed(v.match({ said: words2, options: shown }));
    if (this.point !== at) return this.point === null ? null : this.view();
    if (picked !== null && picked >= 0 && picked < this.shown.length)
      return this.choose(picked);
    const reply = await this.timed(
      v.chat({
        said: words2,
        attitude: this.attitude,
        lastLine: this.lineAt(at).text
      })
    );
    this.host.say(
      reply ?? this.conversation.unmatched ?? "Sorry, what was that?"
    );
    return this.point === null ? null : this.view();
  }
  /** The visitor walks off: the conversation ends where it is. */
  leave() {
    this.point = null;
    this.shown = [];
  }
  go(point) {
    const n = this.conversation.nodes[point];
    this.point = point;
    const key = `${this.conversation.id}/${point}`;
    if (!this.story.visited.includes(key)) this.story.visited.push(key);
    this.apply(n.do ?? []);
    const says = this.lineAt(point);
    this.speak(says.text, says.key);
    this.shown = (n.options ?? []).filter(
      (o) => this.all(o.when) && !(o.once && this.story.chosen.includes(`${key}/${this.indexOf(o)}`))
    );
    this.keep();
    const ended = !(n.options ?? []).length;
    if (ended) this.point = null;
    if (this.host.expect) {
      const next = [...new Set(this.shown.map((o) => o.to).filter((to) => to !== "end" && this.conversation.nodes[to]))];
      if (next.length)
        this.host.expect(
          next.map((to) => {
            const l = this.lineAt(to);
            return this.host.baked?.[l.key] ?? l.text;
          })
        );
    }
    return {
      point,
      // What is said: the baked line where the world ships one.
      says: this.host.baked?.[says.key] ?? says.text,
      options: this.shown.map((o, index) => ({ index, say: o.say })),
      ...ended ? { ended: true } : {}
    };
  }
  view() {
    return {
      point: this.point,
      says: (() => {
        const l = this.lineAt(this.point);
        return this.host.baked?.[l.key] ?? l.text;
      })(),
      options: this.shown.map((o, index) => ({ index, say: o.say }))
    };
  }
  /** The line said at a point: its text, and its key for a baked line. */
  lineAt(point) {
    const n = this.conversation.nodes[point];
    if (typeof n.says === "string") return { text: n.says, key: `${point}/0` };
    const i = n.says.findIndex((s) => this.all(s.when));
    const k = i >= 0 ? i : n.says.length - 1;
    return { text: n.says[k].text, key: `${point}/${k}` };
  }
  /** The visitor's last own words, for the voice to hear. */
  heard;
  /** Says a line: baked if shipped; else by the voice, as written if it is slow or refuses. */
  speak(authored, key) {
    const baked = this.host.baked?.[key];
    if (baked) return this.host.say(baked);
    const v = this.host.voice;
    if (!v) return this.host.say(authored);
    const heard = this.heard;
    this.heard = void 0;
    void this.timed(
      v.line({
        authored,
        attitude: this.attitude,
        ...heard ? { heard } : {}
      })
    ).then((line) => this.host.say(line ?? authored));
  }
  /** A voice's answer, or null if it fails or takes longer than it may. */
  timed(p) {
    return new Promise((done) => {
      const t = setTimeout(() => done(null), this.host.voiceMs ?? 2500);
      p.then(
        (v) => {
          clearTimeout(t);
          done(v);
        },
        () => {
          clearTimeout(t);
          done(null);
        }
      );
    });
  }
  indexOf(o) {
    return (this.conversation.nodes[this.point].options ?? []).indexOf(o);
  }
  all(conds) {
    return (conds ?? []).every((c) => this.holds(c));
  }
  holds(c) {
    if ("flag" in c)
      return (this.story.flags[c.flag] ?? this.shared[c.flag] ?? false) === (c.is ?? true);
    if ("attitude" in c)
      return (c.attitude.atLeast === void 0 || this.attitude >= c.attitude.atLeast) && (c.attitude.atMost === void 0 || this.attitude <= c.attitude.atMost);
    if ("state" in c)
      return this.host.state?.(c.state.thing, c.state.key) === c.state.is;
    if ("saw" in c) return this.story.saw.includes(c.saw);
    if ("carries" in c)
      return meets(this.host.carries?.(c.carries) ?? null, c.grade);
    if ("achievement" in c)
      return (this.conversation.takesFrom ?? []).includes(c.from) && meets(this.host.achievement?.(c.achievement, c.from) ?? null, c.grade);
    const v = c.visited.includes("/") ? c.visited : `${this.conversation.id}/${c.visited}`;
    return this.story.visited.includes(v);
  }
  apply(effects) {
    for (const e of effects) {
      if ("set" in e) {
        if (e.shared) {
          this.shared[e.set] = e.to ?? true;
          this.host.store.saveShared(this.host.world, this.shared);
        } else this.story.flags[e.set] = e.to ?? true;
      } else if ("attitude" in e) {
        this.story.attitude[this.conversation.id] = Math.max(
          -10,
          Math.min(10, this.attitude + e.attitude)
        );
      } else if ("quest" in e) {
        this.story.quest[e.quest] = {
          line: e.line,
          done: !!e.done,
          from: this.conversation.speaker
        };
      } else if ("order" in e) this.host.order?.(e.order);
      else if ("play" in e) this.host.play?.(e.play);
    }
  }
  /** Another character's conversation may have changed the visitor's story since: start from the save. */
  reload() {
    if (this.point !== null) return;
    this.story = this.host.store.load(this.host.world, this.host.visitor) ?? this.story;
    this.shared = this.host.store.loadShared(this.host.world);
  }
  keep() {
    this.host.store.save(this.host.world, this.host.visitor, this.story);
    this.host.changed?.(this.saved);
  }
};

export {
  emptyStory,
  memoryStore,
  savedStories,
  checkConversation,
  matchOption,
  DialogueRunner
};
