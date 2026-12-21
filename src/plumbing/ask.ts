/**
 * Words a scene asks the visitor for (`ctx.ask`; the kit's docs/backlog/a-scene-asks-for-words.md): a name for the
 * thing they made, a question to a character in their own words. In a headset on the kit's keyboard, drawn in the
 * scene, with Speak, Paste and "Headset's keyboard" by its own rules; on a flat screen in a box on the page. The
 * console's own rows are written on the same keyboard, by the same call (`row`).
 *
 * One at a time: a scene that asks while something is being written gets nothing, so words half written are never
 * lost to it, and a row the visitor pressed themself takes the keyboard. The scene is told the words once the visitor is done, and
 * nothing before that.
 */

/** What a scene asks for. */
export interface Asked {
  /** What is being asked for, over the words: "Name your boat". 80 characters at most. */
  title: string;
  /** The most characters it may have: 280 left out, 2000 at most. */
  maxLength?: number;
}

/** What the kit's keyboard is asked (`Keyboard`, nswp-sdk/three), as much of it as is used here. */
interface Board {
  readonly open: boolean;
  ask(o: { title: string; value?: string; multiline?: boolean; maxLength?: number }): Promise<string | null>;
  cancel(): void;
}

/** A box on the page to write in: how to take it away, as if they gave up. */
export type FlatBox = (o: { title: string; maxLength: number }, done: (text: string | null) => void) => () => void;

export const ASK_LIMITS = { title: 80, length: 280, most: 2000 } as const;

/** The words as a scene is given them: one line, trimmed, no longer than asked, never half a character; null if none. */
export function wordsOf(text: string | null, maxLength: number): string | null {
  const line = (text ?? "").replace(/\s+/g, " ").trim();
  const cut = line.slice(0, maxLength).replace(/[\uD800-\uDBFF]$/, "").trim();
  return cut || null;
}

export function createAsk(o: {
  keyboard: () => Board | null;
  presenting: () => boolean;
  /** Whether the world is there to be asked in: not while a doorway is being crossed. */
  here: () => boolean;
  box?: FlatBox;
}) {
  const box = o.box ?? flatBox;
  /** The scene's own question while it is up: how to end it with no answer, and whether it was asked in a headset. */
  let up: { stop: () => void; inHeadset: boolean } | null = null;
  const cancel = () => up?.stop();
  return {
    /** Whether a scene's question is up on the page, so the mouse and the keys are the box's. */
    get onPage(): boolean {
      return !!up && !up.inHeadset;
    },
    /** What a scene asks (`ctx.ask`). */
    ask(asked: Asked): Promise<string | null> {
      const title = String(asked?.title ?? "").replace(/\s+/g, " ").trim().slice(0, ASK_LIMITS.title);
      const most = Number(asked?.maxLength ?? ASK_LIMITS.length);
      const maxLength = Number.isFinite(most) ? Math.max(1, Math.min(ASK_LIMITS.most, Math.floor(most))) : ASK_LIMITS.length;
      const inHeadset = o.presenting();
      const board = o.keyboard();
      if (up || !o.here() || (inHeadset && (!board || board.open))) return Promise.resolve(null);
      return new Promise((answer) => {
        let over = false;
        let away = () => {};
        const end = (text: string | null) => {
          if (over) return;
          over = true;
          up = null;
          answer(wordsOf(text, maxLength));
        };
        up = {
          inHeadset,
          stop: () => {
            end(null);
            away();
          },
        };
        if (inHeadset) {
          away = () => board!.cancel();
          board!.ask({ title, maxLength }).then(end, () => end(null));
        } else away = box({ title, maxLength }, end);
      });
    },
    /** A row of the console's, pressed by the visitor: the keyboard is theirs, and a scene's question gives way. */
    row(asked: { title: string; value?: string; multiline?: boolean; maxLength?: number }): Promise<string | null> {
      cancel();
      return o.keyboard()?.ask(asked) ?? Promise.resolve(null);
    },
    cancel,
    /** Each frame: gone with the world it was asked in, or with the headset. */
    tend(): void {
      if (up && (!o.here() || up.inHeadset !== o.presenting())) cancel();
    },
  };
}

/** The box on a flat screen: a line or a few to write in, Cancel and Done. Enter is Done, and Escape is Cancel. */
const flatBox: FlatBox = ({ title, maxLength }, done) => {
  const dialog = document.createElement("dialog");
  dialog.className = "nswp-ask";
  dialog.setAttribute("aria-label", title || "Write");
  const long = maxLength > 120;
  const field = document.createElement(long ? "textarea" : "input");
  field.maxLength = maxLength;
  field.name = "nswp-ask";
  field.autocomplete = "off";
  if (field instanceof HTMLTextAreaElement) field.rows = 4;
  const label = document.createElement("label");
  label.textContent = title;
  const button = (words: string, main: boolean, act: () => void) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = words;
    Object.assign(b.style, { font: "inherit", fontWeight: main ? "700" : "500", padding: "10px 18px", minHeight: "44px", borderRadius: "8px", border: "1px solid #2a3a4a", background: main ? "#eef5fb" : "transparent", color: main ? "#0a1018" : "inherit", cursor: "pointer" });
    b.addEventListener("click", act);
    return b;
  };
  let over = false;
  const finish = (text: string | null) => {
    if (over) return;
    over = true;
    for (const type of KEYS) window.removeEventListener(type, keys, true);
    dialog.close();
    dialog.remove();
    done(text);
  };
  // The keys are the box's while it is up: the world, and a scene's own listeners, hear none of them.
  const keys = (e: Event) => {
    e.stopPropagation();
    const k = e as KeyboardEvent;
    if (e.type !== "keydown" || k.isComposing) return;
    if (k.key === "Escape") return k.preventDefault(), finish(null);
    if (k.key === "Enter" && !k.shiftKey && e.target === field) k.preventDefault(), finish(field.value);
  };
  for (const type of KEYS) window.addEventListener(type, keys, true);
  dialog.addEventListener("cancel", () => finish(null));
  dialog.addEventListener("close", () => finish(null));
  Object.assign(dialog.style, { width: "min(92vw, 460px)", boxSizing: "border-box", padding: "20px", border: "1px solid #2a3a4a", borderRadius: "14px", background: "#0a1018", color: "#eef5fb", font: "16px/1.45 system-ui, sans-serif" });
  Object.assign(label.style, { display: "grid", gap: "8px", marginBottom: "14px", overflowWrap: "anywhere" });
  Object.assign(field.style, { font: "inherit", width: "100%", boxSizing: "border-box", padding: "10px", color: "inherit", background: "#101a26", border: "1px solid #2a3a4a", borderRadius: "8px", resize: "none" });
  const row = document.createElement("div");
  Object.assign(row.style, { display: "flex", gap: "10px", justifyContent: "flex-end" });
  row.append(button("Cancel", false, () => finish(null)), button("Done", true, () => finish(field.value)));
  label.append(field);
  dialog.append(label, row);
  document.body.append(dialog);
  if (document.pointerLockElement) document.exitPointerLock();
  dialog.showModal();
  field.focus();
  return () => finish(null);
};
const KEYS = ["keydown", "keyup", "keypress"] as const;
