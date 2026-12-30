/** What your scene is given, and what it hands back. */
import type * as THREE from "three";
import type { Achievement, Arrival, Board, Layout, PortalDestination } from "@nswp/core";
import type { Footprint, GlowWalls, GlowWallsOptions, MeshBuilder, PortalGate, Seat, V3 } from "nswp-sdk/home";
import type { PerformanceMonitor, Talk, Achievements, BriskBody, BriskGround, Comfort, DoorHall, Feel, FigureStyle, HallDoor, GrabOptions, HowHeld, OwnHeldDoes, OwnHold, PanelContent, PanelPlace, RoomHead, Scores, Sounds, SoundTheme, WorldPlay } from "nswp-sdk/three";
import type { Controls, Corner, Presence, UiKeys } from "../../vendor/nswp/sdk/ui.js";
import type { Captions, JukeboxChannel, Performer } from "../../vendor/nswp/sdk/music.js";
import type { Asked } from "./ask.js";
import type { Conversation, DialogueHost } from "../../vendor/nswp/sdk/dialogue.js";

/** world.json */
export interface WorldConfig {
  world: { d: string; title: string; url: string; summary?: string; items_offered?: string[]; modes?: string[]; capabilities?: string[]; audience?: "kids" | "general" | "adult"; topics?: string[] };
  /**
   * False where this world wants no door to the visitor's main place by itself. Left out, a visitor whose client names
   * one (Cyberspace, under BitPortal) finds it near the main entrance, unless one of the scene's own doors leads there.
   * `{ "at": [x, z] }` stands it there instead, with `facing` in degrees where it shouldn't face the main entrance.
   */
  mainDoor?: boolean | { at: [number, number]; facing?: number };
  /** False for a world with comments of its own: no "Comment to an agent" in the menu. Left out, every visitor has it. */
  comments?: boolean;
  /**
   * What this world is about, on the floor: where its middle is (x, z), and half its width in metres (1 if left out).
   * The door to the main place never stands in front of it.
   */
  centrepiece?: { at: [number, number]; half?: number };
  /**
   * The owner's own public key: the identity they sign in with (npub1…), not the key this folder signs with.
   * Naming it here lets the site admit it, which is how the owner shows this world is theirs (NSWP-07).
   */
  owner?: string;
  /** The Airlock a visitor is sent through when they arrived without one of their own. */
  airlock: string;
  /**
   * Where a visitor signs in who opened this world's address themselves, with no client to say where theirs is:
   * an https address. Left out, BitLogin's, so that signing in is the same in every world. "" for none. A
   * visitor a client brought signs in where that client says, whatever is here.
   */
  signer?: string;
  relays: string[];
  /**
   * Where visitors can arrive. `main-entrance` is the default. Positions are metres; yaw is degrees, 0 facing −Z.
   * Each is a set of places (NSWP-01, "Places to arrive"): its own spot first, then `places`, eight in all for a
   * world with rooms (four otherwise), each a metre or more from the others and where a visitor may stand, so that
   * people arriving together land apart. `npm run check` says if there are too few.
   */
  entryPoints: Record<string, { position: [number, number, number]; yaw: number; places?: { position: [number, number, number]; yaw: number }[] }>;
  sky?: string;
  /**
   * This world's own sounds. Each is a file in the `sounds/` folder, by name: `{ "cues": { "step": "sounds/step.ogg",
   * "press": null }, "music": "sounds/loop.ogg", "hum": null }`. A cue set to null is silent; one left out keeps
   * the default. A list of files for a cue is chosen among each time; a list for `music` plays in turn. `music`
   * and `hum` set to null mean none; left out, they are the ones every world starts with.
   */
  sounds?: SoundTheme;
  /**
   * `false` where this world wants no music shared between its visitors: a concert, a library. Each visitor
   * still hears their own. It can only be switched off here, never on: sharing and hearing are each visitor's choice.
   */
  sharedMusic?: boolean;
  /**
   * What this place sounds like as a room: its echo, `{ "reverb": { "decay": 4.5, "wet": 0.35 } }` for a stone hall
   * (decay in seconds, 0.1 to 8, the one number needed; wet 0 to 1; predelay; tone; way "room" or "network"). Its
   * cues, its music and the voices of the people in it are heard with it; the visitor's own music and the menu's
   * sounds stay dry, and the visitor may turn it off ("Room echo"). Left out, a dry room.
   */
  acoustics?: unknown;
  /**
   * How the visitor's console is drawn here: `{ hud, skin, mark }` (the kit's "A world's skin"). `hud` is "full" (as
   * always, in the skin's colours), "restyled" (the same pieces with your corners, type, icon weight, bar side and
   * size) or "own" (only the mark: your scene draws its HUD, and must say its actions with `ctx.controls.means`).
   * Left out, the console as always, in your home's accent.
   */
  ui?: unknown;
  /**
   * Whether this world's page may run WebAssembly, for an engine shipped as WebAssembly (Godot, a voice or a physics
   * engine). The site's own setting, read by the build into the page's rules (`'wasm-unsafe-eval'`), and not part of
   * the signed announcement. Off unless true.
   */
  webassembly?: boolean;
  /**
   * Where this world moved from: `{ "from": ["https://its-old-address.example"] }`, the new address being `world.url`'s.
   * Serve the same `dist/` at every old address too, never sent on by the host: the first time a visitor opens an old
   * one, it hands what it keeps for them to the new one, in their own browser, and after that only sends on (NSWP-02,
   * "A world that moves"). Read by the build; not part of the signed announcement.
   */
  moved?: { from: string[] };
  /**
   * Each door's light: `"picture"`, its own picture's colour once the picture has come (left out, the same), or
   * `"accent"`, this world's own colour for every door.
   */
  doorGlow?: "picture" | "accent";
  /**
   * How much room the controls take. `presence` is "full" (the whole HUD),
   * "quiet" (one mark in `corner`) or "hidden". `keys` changes or switches off
   * the keys the HUD answers to: `{ "menu": "p", "hotbar": false }`.
   */
  controls?: { presence?: Presence; corner?: Corner; keys?: Partial<UiKeys> };
  /**
   * The boards this world keeps score on, if it keeps score at all (NSWP-15): `{ "id": "lap", "title": "Fastest
   * lap", "order": "low", "format": "time" }`. Left out, there is no Scores tab. Say `scores` in
   * `world.capabilities` with it.
   */
  boards?: Board[];
  /**
   * What this world marks, if it marks anything (NSWP-16): `{ "id": "first-lap", "title": "First lap" }`. Left
   * out, there is no Achievements tab. Say `achievements` in `world.capabilities` with it.
   */
  achievements?: Achievement[];
}

export interface PortalOptions {
  label?: string;
  /** Where the doorway stands on the floor, in metres. */
  position?: [number, number, number];
  /** Degrees about the vertical. 0 faces the main entrance. */
  rotation?: number;
  color?: THREE.ColorRepresentation;
}

export interface SceneContext {
  /** The View tab's local XR meter. Set monitor.options.detail to supply scene counters. */
  monitor?: PerformanceMonitor;
  /** When the frame being drawn began, on `performance.now()`'s clock: for a scene that times its own work. */
  readonly frameAt?: number;
  /**
   * How this visitor moves in a headset, as it is now: walking and turning smoothly or in steps, and which hand's stick
   * walks (`moveHand`). To read, never to set: it is theirs, in the Moving tab. Undefined until their hands are ready.
   */
  readonly comfort?: Comfort;
  /** Is the editor's own non-modal wrist workspace up? */
  editorPaletteOpen?(): boolean;
  /**
   * For a world with an editor of its own (building in the world, as the Forge does). Whatever the kit has open over
   * the world (its menu in a headset, the keyboard, the panels' library, a crossing's walls) has the editor's input,
   * so the editor waits while `editingBlocked()` is true. Pass true to keep working beside its own wrist palette.
   */
  editingBlocked?(allowPalette?: boolean): boolean;
  /** Is the ray of controller `slot` (0 or 1) on something of the kit's (its menu, a panel, a crossing)? Then it isn't the editor's. */
  editorRayBlocked?(slot: number): boolean;
  /** Is the view covered (in a headset, the menu or the keyboard open, a crossing's walls up)? An editor's on-screen tools hide then. */
  editorCovered?(): boolean;
  /** Open the kit's menu at a tab (its `id`), for an editor's own button that leads there. */
  editMenu?(tab: string): void;
  /** Close the kit's menu again, for an editor's own button that is done with it. */
  closeEditor?(): void;
  /**
   * The headset's controllers, to listen to them (`selectstart`, `squeeze`) from the first frame: before a visitor who
   * arrives already in VR has a session attached. The same as `renderer.xr`.
   */
  editorXR?(): THREE.WebXRManager;
  /**
   * A game's HUD on the wrist: the place on the left forearm, beside the menu's arch, where a game hangs its readouts in
   * a headset. It is shown while that arm is raised and the menu shut (its `visible`); nothing is drawn there by the
   * kit. Undefined before the menu is made.
   */
  gameArm?(): THREE.Group | undefined;
  /** How the visitor is, by the room's rules of play (`ctx.play`): `{ value, full }`, or undefined out of play. */
  gameHealth?(): { value: number; full: number } | undefined;
  /** May items be used here at all (world.json's `items` is not "none")? A game's item tools hide when not. */
  gameItems?(): boolean;
  /** The current held item takes the player's primary press. */
  itemUsesPress?(): boolean;
  /** Are a crossing's walls up (leaving for or arriving from a world)? A game's HUD stops while they are. */
  crossingActive?(): boolean;
  /** Where the visitor stands: the rig's position, their feet on the floor (the camera is the head). */
  gamePosition?(): Readonly<THREE.Vector3>;
  /**
   * How the visitor's body is held while your scene's `feel` has it: `feet` over the floor they left, `tall` the eye
   * over the feet, `down`, `airborne`, and `speed`, how fast they rise. Null while the usual movement is on.
   */
  briskBody?(): Pick<BriskBody, "feet" | "tall" | "down" | "airborne" | "speed"> | null;
  /** Crouch is held by somebody who swims (your scene's `swims`): they want to go down. */
  crouchDives?(): boolean;
  /** Before your scene puts them somewhere else: a jump is over, and they stand where it had taken them (`ground.land`). */
  plantBody?(): void;
  /** How many times closer the view is just now (`feel`'s closer look), 1 as usual. */
  closerLook?(): number;
  /**
   * Take the visitor to another world, chosen in an editor of your own (a list of worlds, a map): through the room's
   * walls and their Airlock, which shows the whole card, as a link in the chat does. Give its `url`, or its Nostr
   * address (`naddr`, the world's announcement) and, if you know one, the `entryPoint` to arrive at; `title` is what
   * the walls say while they rise. A world that doesn't open lets them stay, told so.
   */
  visitWorld?(url: string | undefined, title: string, naddr: string, entryPoint?: string): void;
  /**
   * Change the world's model or the visitor's view under the kit's comfort fade, as a seat or a door does: `change` runs
   * while the view is faded (in a headset, the visitor's jump), and the visitor is put at `landing` ([x, z]) if they may
   * stand there.
   */
  editView?(change: () => void, landing?: [number, number]): void;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  /** Move this, not the camera, to move the visitor. In VR the headset moves the camera inside it. */
  rig: THREE.Group;
  renderer: THREE.WebGLRenderer;
  /** The two together, under the name the kit's own worlds have them by: for making your scene's programs ahead of its first frame. */
  readonly drawnWith?: { renderer: THREE.WebGLRenderer; camera: THREE.Camera };
  /**
   * Between two pieces of a heavy `buildScene`: `await ctx.pause()`. Someone who arrives in a headset waits behind moving
   * stars, and a page draws its own frames there: built in one go, the world holds the stars still for as long. Settled
   * at once for everybody else, and called often it costs little.
   */
  pause(): Promise<void>;
  /**
   * Fulfilled once everything round your scene stands (the menu, the hands, the room), before its first frame. What your
   * scene loads by itself waits for it before it touches any of those: `void ctx.stands.then(…)`. Never await it inside
   * `buildScene`: it comes after `buildScene` has returned, so the world would wait for ever.
   */
  readonly stands: Promise<void>;
  /**
   * Every door standing now, a hall's and the main place's among them, for hanging something clear of them. `signs` are
   * those the kit hangs apart from the doors: none here, where every other sign is your scene's own.
   */
  standing?(): { doors: readonly { group: THREE.Object3D; main: boolean }[]; signs: readonly THREE.Sprite[] };
  config: WorldConfig;
  /** home.json, checked and ready to draw. */
  layout: Layout;
  /**
   * Everything a visitor can do here, drawn as a HUD on a flat screen and as a
   * console in a headset. Add your own: `ctx.controls.add({ id, label, icon,
   * section, act })`. Say a few words for a moment with `ctx.controls.say()`.
   */
  controls: Controls;
  /**
   * The world's sounds. `ctx.sounds.play("grab")` plays one of the cues: the
   * world's own file if `world.json` names one, the default otherwise, and
   * nothing if the visitor has effects off.
   */
  sounds: Sounds;
  /**
   * Change what the place sounds like as a room as the visitor goes from one part to another: a nave's long echo, a
   * crypt's short one, none outside. `acoustics` as world.json says it, or null for a dry room.
   */
  acoustics(acoustics: unknown): void;
  /**
   * Where this world's own sound goes in, to be heard as the place's: `music` at the visitor's music volume (a choir,
   * an organ), `effects` at their effects volume (a machine, a bell). Make nodes in `context` and connect them here:
   * they ring with the room's echo, pass the one limiter, and go quiet at "All sound off". Never connect to the
   * context's own destination: nothing of the visitor's would rule it.
   */
  audio: { context: BaseAudioContext; music: AudioNode; effects: AudioNode };
  /** Go on to the next piece of this world's music now, keeping the visitor's mix. False where it has one piece, or none. */
  nextMusic?(): boolean;
  /** Stop this world's playlist without changing the visitor's sound settings. */
  stopPlaylist?(): void;
  /**
   * Step the place's music back to a tenth for a moment of this world's own (a performance, a speech), and have it
   * back by calling what this returns. Counted with every other reason: the music comes up only when all let go.
   */
  holdMusicBack(reason: string): () => void;
  /**
   * The words of a performance on the visitor's screen and in a headset, as they are sung (NSWP-18, "The words on
   * screen"): the kit's captions for a singer, already following the visitor's own "Words of what is sung" (off, they
   * are hidden). Call `update(time, distance, xr)` each frame, and `dispose()` when it is over.
   */
  captions(performer: Performer, options?: { near?: number; far?: number }): Captions;
  /**
   * Make a thing solid: no one walks through it. Its footprint, as the kit's pieces hand it back
   * (`ctx.solid(addBench(...).footprint)`; addPlinth, addTable, addLamp and addPlant hand theirs back too), or as you
   * say it for a model of your own: `{ at: [x, z], w, d, facing, height }`, in metres, `facing` in degrees (0 toward
   * +z, 90 toward +x). The keys, a tap's walk, a stick and a headset's step all stop at its edge, a person's width
   * away; a thing thrown passes over it above its `height`. Returns how to take it away again.
   */
  solid(footprint: Footprint): () => void;
  /**
   * A place to sit: `ctx.seat(addBench(...).seat)`, or `{ at: [x, y, z], facing, height, w? }` for a seat of your own
   * (`facing` is the way someone sitting looks). One press takes it (a click, a tap, a headset's trigger, or its row on
   * the bar, "Sit down" or your own `says`: "Sit in the front row"): the visitor is walked to its front and seated,
   * facing out, the view lowered at a desk and on a phone, and everyone in the room sees them seated on it. "Stand up",
   * or any walk, stands them. `onSit` and `onStand` are told as they do. Returns how to take it away again.
   */
  seat(seat: Seat, options?: { says?: string; onSit?: () => void; onStand?: () => void }): () => void;
  /**
   * Ask the visitor for words of their own: `const name = await ctx.ask({ title: "Name your boat", maxLength: 40 })`.
   * In a headset the kit's keyboard comes up in front of them, with Speak, Paste and "Headset's keyboard" where the
   * browser has them; on a flat screen, a box on the page. It answers with the words, one line, trimmed and never
   * longer than `maxLength` (280 left out, 2000 at most), or null where they gave up, wrote nothing, went through a
   * door or took the headset off. One at a time: asked while something is being written, it answers null at once. Your
   * scene hears no key press and no microphone, only the words. Ask from the visitor's own press, never by surprise.
   */
  ask(asked: Asked): Promise<string | null>;
  /**
   * A character that talks (the kit's docs/controls-kit.md, "Talking with a character"; `addTalk`), as the kit's own
   * worlds' `kit.talk`. A press on `who` (a click, a tap, the trigger) opens its conversation in a panel beside it,
   * clear of its face, chosen the same ways or by ↑ ↓ and F; walking away ends it. Its story is kept in the visitor's
   * saves, for this world. Write the conversation as data and check it with `checkConversation` from
   * `nswp-sdk/dialogue` as you write it. `host` is the rest of what it may ask of your world (`DialogueHost`: what the
   * visitor has, what to do on `{ do: "…" }`). `face`, a Docent's (`createDocent`), speaks each line as it is said.
   * `who` is what a press meets, standing where its origin is: for a Docent (posed from its head, its group left at
   * the origin), an unseen body standing where its head is. Returns the talk (`open()`, `close()`, `isOpen`).
   */
  talk(o: { who: THREE.Object3D; name: string; conversation: Conversation; says?: string; show?: (line: string) => string; face?: { speaking(seconds: number): void }; host?: Partial<Omit<DialogueHost, "world" | "visitor" | "store">> }): Talk;
  /**
   * The kit's bench in one line: drawn at `at` facing `facing` (degrees, 0 toward +z, 90 toward +x; whoever sits on
   * it looks that way), `length` metres across (1.4 left out, which seats two; kept to 0.6 to 12), solid, and a seat
   * for one person every 0.6 m of it. `says`, `onSit` and `onStand` are `seat`'s. Give it your `builder` to draw it
   * into your one mesh with everything else that stays still (call it before `builder.build`); without one it is a
   * mesh of its own in this room's colours. Returns its footprint and its seat.
   */
  bench(at: V3, options?: { facing?: number; length?: number; builder?: MeshBuilder; says?: string; onSit?: () => void; onStand?: () => void }): { footprint: Footprint; seat: Seat };
  /**
   * Glowing walls where the place ends (`createGlowWalls` from `nswp-sdk/home`): `segments`, each from one point on
   * the floor to another, or `runs`, a corridor's two sides, with `color`, `height`, `density`, `fade`, `motes` and
   * `moteColor`. A wall of light rising from a line on the floor and fading to nothing, with traces running in lanes
   * along it. Light only: never pointed at, pressed or stood on (what is solid is `solid`), and seen at an angle it
   * tints what is beyond, never covers it. Added to the scene and kept in time by the plumbing, standing still for a
   * visitor with Motion off. `dispose()` takes it away. A hall of doors stands its own with `walls: true`.
   */
  glowWalls(options: Omit<GlowWallsOptions, "motion">): GlowWalls;
  /**
   * The room's channel for a jukebox (NSWP-18, "A jukebox"; `roomJukeboxChannel` from `nswp-sdk/music`):
   * `new Jukebox(...).setChannel(it)`, so everyone in the room hears one programme and may ask for what plays next.
   * Null out of a room (the visitor is their own host). The same object for as long as it is the same room: ask it
   * each frame, and give it to `setChannel` only when it is a different one (that listens to the room afresh). Only
   * the jukebox's words: the room's others stay the kit's.
   */
  jukeboxChannel(): JukeboxChannel | null;
  /**
   * Where the room's other members are now, for your NPCs and bodies to keep room from live players: `ctx.presence.heads()`
   * gives each as `{ id, at, yaw, headset }`: `at` their head in the world's space (x, height, z); `yaw` where it faces,
   * in radians (0 along -z, π/2 along -x; forward on the floor is `[-Math.sin(yaw), -Math.cos(yaw)]`); `headset` whether
   * they are in one; and `id` this page's own name for them (`m1`, `m2`, ...), the same while the page is open. Never
   * their key or their name. Only those drawn here, never the visitor themselves; empty out of a room. Read only: ask it
   * each frame.
   */
  presence: { heads(): RoomHead[] };
  /**
   * Say a value of your world's own to everyone in the room, and to anyone who joins later: `name` is `<world>:<word>`
   * (a to z, 0 to 9 and -, 32 at most, never `juke:` or `room:`), `value` JSON of 4096 bytes at most, and `null` holds
   * it no more. The latest of each, at most one a second, over the room's own connections, never a relay. Kept for the
   * next room and said there by itself. False, and nothing said, outside the limits or with no room joined.
   */
  say(name: string, value: unknown): boolean;
  /**
   * Be told each member's value of `name` (their session key and the value): at once for each held now, then each new
   * one, and `null` when they let it go, leave or drop, or when this visitor leaves the room. Stays through leaving and
   * joining again. Returns how to stop. A value is someone's say, not a fact: check it before your world acts on it.
   */
  heard(name: string, fn: (sessionPubkey: string, value: unknown) => void): () => void;
  /** How the visitor arrived, or null if they came by an ordinary link. */
  arrival: Arrival | null;
  /**
   * Make a portal to another place and add it to the scene. The plumbing
   * animates it, looks up its name, and lets visitors through. To switch one
   * off, set `gate.group.visible = false`: a hidden portal can't be used.
   */
  addPortal(destination: PortalDestination | { coordinate: string }, opts?: PortalOptions): PortalGate;
  /** Hand over portals made elsewhere (the home's own, say) so visitors can go through them. */
  usePortals(gates: PortalGate[]): void;
  /**
   * Take portals back: nobody can go through them, point at them or find them in Travel any more. For doors that
   * come and go. It doesn't take them out of the scene or dispose of them: that is yours (`gate.dispose()`).
   */
  dropPortals(gates: PortalGate[]): void;
  /**
   * A hall of doors this world stands (`createDoorHall` from `nswp-sdk/three`): its doorways are walked into,
   * pointed at and taken through the visitor's Airlock as this world's own are, and listed in a menu section of
   * their own ("Doors here", or `section`; `false` where your scene lists its doors itself, and the menu then gets
   * none from here). The visitor may walk its corridor past where the scene ends. What is
   * said of each place is only what the kit checked itself (`followHall`). Place it (`hall.group`) and add it to the
   * scene yourself; the plumbing steps it each frame.
   */
  useHall(hall: DoorHall, opts?: { section?: string | false }): void;
  /**
   * Go through a hall's door from a list of your scene's own (`useHall` with `section: false`), whether its doorway
   * stands just now or not: through the visitor's Airlock, as any door.
   */
  takeDoor?(door: HallDoor): void;
  /**
   * Make something a visitor in a headset can pick up, with a controller's
   * grip or a pinch of tracked fingers: `ctx.grabbable(mesh, { release:
   * "return" })`. It moves on their screen only; others in a room don't see
   * it move. Never make picking something up the only way to do anything a
   * visitor needs: most visitors have no grip. Returns how to take it back:
   * after that it can't be picked up, and a hand that has it lets go.
   */
  grabbable(object: THREE.Object3D, options?: GrabOptions): () => void;
  /**
   * Make whatever hand holds this let go of it now, where it is: something got in the way, or a round ended. Never a
   * throw, even from a hand in mid-swing. Says whether a hand had it.
   */
  letGo(object: THREE.Object3D): boolean;
  /**
   * Name a board of your own that people read close by: a lectern, a sign, a wall of text. In a headset, what the kit
   * says comes up low ahead of the eyes, where such a board stands; named, it comes over the board's top edge instead.
   * The kit's own panels (`ctx.panel`) and keyboard need no naming. Returns how to stop, for a board you take away.
   */
  readable(object: THREE.Object3D): () => void;
  /**
   * Hold a thing of your world's own as a Bag item is held: `ctx.hold(blaster, howHeld({ size, colliders: [], carry:
   * "aimed", muzzle }), { use: "Fire", second: "Reload", onSecond: reload, onSide })`. In a headset the kit puts it in
   * the holding hand's palm by its grip, aimed along that hand's ray, and closes the hand round it; the free hand's
   * grip (or pinch) on it takes it, as "Swap hands" in the Bag tab does at a desk and on a phone; the room sees which
   * hand; the tag over the hand says its presses; and B (Y on the left) on the holding hand is `onSecond`, the menu
   * the free hand's. The trigger's first press stays yours. Its origin is its foot, as an item's. At a desk and on a
   * phone you still draw it, on the side `onSide` says. `release()` lets it go; a Bag item taken lets it go too.
   */
  hold(thing: THREE.Object3D, how: Pick<HowHeld, "grips" | "carry">, does?: OwnHeldDoes): OwnHold;
  /**
   * Hang a panel: a note, a picture or a video in a frame a visitor can
   * move, resize and put away. Without a place it hangs in front of where
   * they arrive. A world's own panels are there for every visitor, and are
   * not kept by any of them.
   */
  panel(content: PanelContent, place?: Partial<PanelPlace>): void;
  /**
   * Name a thing in the world as one this world offers (an item's coordinate, or an `naddr` naming one): a click or
   * a tap on it is one press, held and put in the visitor's bag at once, by their own sign-in address where no client
   * writes the bag (an account is asked once, a guest isn't). Only for an item world.json's `items_offered` lists:
   * anything else is refused, with one console line. One offer for each thing: offering it again replaces the last,
   * and `ctx.offerItem(thing, "")` takes it away. True where it is offered now.
   */
  offerItem(thing: THREE.Object3D, item: string): boolean;
  /**
   * Items in play, where this world's items rule is "play" and it has rooms; null anywhere else: where a thing
   * sent came to rest and on what (`onLanded`), a say over how many of a thing are carried (`supply`, `refill`),
   * and this world's own bodies holding and firing an item (`bodyHolds`, `sendFor`). Nothing of it is said to the
   * room, and nothing here fires what a visitor holds.
   */
  play: WorldPlay | null;
  /**
   * This world's scores (NSWP-15), where world.json names `boards`; null where it names none.
   * `ctx.scores.record(board, score)` keeps a visitor's best on the device; posting it is theirs, from the Scores tab.
   */
  scores: Scores | null;
  /**
   * This world's achievements (NSWP-16), where world.json names some; null where it names none.
   * `ctx.achievements.earn(id)` keeps what a visitor earned on the device; showing it is theirs to do.
   */
  achievements: Achievements | null;
}

export interface SceneHandle {
  /** Opt in by naming the active world menu workspace tab. The visitor menu stays modal. */
  editorPalette?(): string | undefined;
  update?(t: number, dt: number): void;
  /** Leave the cursor with a desktop editor for now (true), without changing the visitor's own settings. Asked by the kit's desk controls. */
  freeCursor?(): boolean;
  /**
   * A livelier way of moving at a desk, asked for by name: `feel: () => "brisk"`. Quicker on foot, a higher jump, a
   * lower crouch, a slow walk on Alt and a closer look on the right mouse button or Z. Asked every frame, so you may
   * want it here and not there. Never in a headset or on a phone, whatever is said. Left out, everyone moves the usual way.
   */
  feel?(): Feel | undefined;
  /**
   * With `feel`: your scene's own floors and ceilings under and over the visitor, in heights from the floor they last
   * stood on. `land(feet)` says they stand that much higher (or lower) now: lower your scene by it, and count from there.
   * Left out, the floor is flat.
   */
  ground?: BriskGround;
  /** With `feel`: deep water has the visitor now, and your scene moves them up and down in it. */
  swims?(): boolean;
  /** With `feel`: your scene has Ctrl shortcuts of its own just now, so Ctrl alone waits a moment before it crouches. */
  shortcuts?(): boolean;
  /** With `feel`: false where the left button's press meant something of yours, so that holding it doesn't look closer. */
  leftFree?(): boolean;
  /**
   * A hall's door somebody goes through, for a scene whose halls lead to pages of its own site too. Say where the door
   * leads, and that goes through the visitor's Airlock as any door does; or open your own page there and then, and
   * return null. Left out, the door's own destination.
   */
  openDoor?(door: HallDoor, immersive: boolean): PortalDestination | null;
  /**
   * May a visitor stand with their head above this spot on the floor? Return
   * false inside walls and past edges. Walking with the keyboard and stepping
   * both ask first. A visitor walking about their real room in a headset can't
   * be stopped, and shouldn't be moved against their will. What you made solid
   * (`ctx.solid`) is refused as well, so a bench needs no line here.
   */
  canStand?(x: number, z: number): boolean;
  /** Set false to turn off stepping (point at the floor and select to stand there). On by default. */
  stepping?: boolean;
  /**
   * Fit the other people in a room to this world: a `palette` their Docent's
   * colours are fitted to. Left out, each is drawn as they chose to look.
   * (`material` and `omit` were the old figure's: the kit reads and ignores
   * them now, saying so once in the console.)
   */
  figureStyle?: FigureStyle;
  /** Things to leave out of this world's preview picture, such as anything about one visitor. */
  hideFromPreview?: THREE.Object3D[];
}

export type BuildScene = (ctx: SceneContext) => Promise<SceneHandle> | SceneHandle;
