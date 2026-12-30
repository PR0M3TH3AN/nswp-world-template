/**
 * PLUMBING. This file does the things every world on the protocol has to do
 * the same way, so that your scene doesn't have to:
 *
 * - reads how the visitor arrived, and removes that from the address at once;
 * - sends every outbound portal through the visitor's Airlock;
 * - runs VR on any headset, and mouse, touch and keyboard without one;
 * - offers the way back to the visitor's own lobby;
 * - runs the shared room (other visitors, with voice) when someone joins it.
 *
 * You can change this file. If you do, `npm run check` will tell you, because
 * the rules in RULES.md are then yours to keep by hand.
 *
 * Input uses only the WebXR `select` event, which controllers, hand pinches
 * and gaze-and-pinch all produce, so nothing here is specific to one headset.
 */
import * as THREE from "three";
import { VISITOR_DEFAULTS, pressOf, doorLit, floorFar, PRESS, type PressHit, type PressWay, cleanItemLists, itemAllowed, itemsOffered, offeredCoordinate, type Meaning, checkPreviewBytes, cleanItemsRule, decodeNaddr, encodeNaddr, relayHints, parseLayoutEvent, portalTarget, parseWorldEvent, queryRelays, verifyEvent, WORLD_KIND, type Layout, type PortalDestination, ITEM_RULES, worldOffers, type ItemsRule, type Offer, entryPlaces, leastEntryPlaces, type MenuState, isTryingHost, type ItemInput, SELLING_OPEN, doorGlowOf } from "@nswp/core";
import { arrival, configure, createLeadHand, doorCard, portal, somethingBrought, stayedLine, takeBrought, watchBrought, whyStayed, type StayedWhy } from "nswp-sdk";
import { addBench, createAlloy, createGlowWalls, type GlowWalls, createPortalGate, createSeats, createSolids, MeshBuilder, metalTone, type Alloy, DOOR_GLOW_FADE_S, freePlace, frontOf, placesOf, PORTAL_HEIGHT, PORTAL_WIDTH, routeTo, throughDoorway, SEAT_NEAR_M, SEAT_TAKEN_M, seatWords, type Footprint, type PortalGate, type Seat, type SeatPlace, leadsToMainPlace, mainDoorTries, centrepieceSetting, mainDoorSetting, halfViewOf, itemInReach } from "nswp-sdk/home";
import { wristSlider } from "./wrist.js";
import { createPortalWalk, type Contact, takingMouse, textSprite, createPerformanceMonitor, addTalk, type Talk, type TalkView, worldSaves, arriveImmersive, pauseForStars, starsHeld, stepAlong, warmedInPieces, worldPublish, floorIsClear as floorClearOf, hereAs, createSelling, createPaidShown, createCancelled, showsBought, onBoughtChange, type Selling, addBagControls, createDoorHall, followHall, type DoorHall, type HallPage, offerItemFor, worldBagAdd, createFrameGuard, WORLD_PART_STOPPED, worldPlay, type WorldPlay, type Landed, type Play, createScores, createAchievements, addScoreControls, addAchievementControls, worldPersonLines, type Scores, type Achievements, MEAN_REACH, type MeantThing, addItemControls, type ItemControls, createDragLook, createBag, createItems, createDoorRatings, signerNamed, worldPeople, signerWho, worldSigner, addCameraControls, addPanelControls, addRoomControls, lookScale, createFps, type Fps, addSoundControls, addWavlakeControls, createSounds, addJump, createFloorMarks, currentForm, createStepPace, createStroll, reachOf, RUN, KEY_TURN, WALK_SPEED, TAP_REACH, addViewControls, capturePanorama, decodePanorama, pictureAverage, CROUCH_DROP, CROUCH_EASE_S, CROUCH_PACE, createCrouch, createTouchPad, padMeanings, type TouchPad, ripplePortal, DOOR_STAYED, fromDoorway, stepOutOfDoor, createConsole, createCrossing, createEarlyGrabs, createMenuAim, createPanels, createPresence, MENU_AIM, type MenuSeen, createStay, createXrInput, lastHit, noteHit, pointsTo, type RayHit, type Camera, type GrabOptions, type OwnHold, type PanelContent, type PanelPlace, type Panels, type Presence, type XrConsole, type XrInput, warmPrograms, checkHallDoor, type HallDoor, createBrisk, tellOfCtrlW, BRISK, briskPace, type Brisk } from "nswp-sdk/three";
import { addDoorControls, createControls, type Controls, type ControlsMoving, type DoorControls } from "../../vendor/nswp/sdk/ui.js";
// Loaded with the page, so that the page says it speaks the menu's words before it says it is here (protocol/02-doors.md,
// "The client has the menu"): a client that has the menu then draws it, and this page draws none of its own.
// The kit's entries but the first two are named by their file, here and in types.ts: a name such as `nswp-sdk/music` needs
// a line in the world's own tsconfig.json, which an older world's may not have, and its check failed after an update.
import { keepOpen, refuseShortcuts } from "../../vendor/nswp/sdk/keep-open.js";
import { helpWords, keepMenu, portAbove } from "../../vendor/nswp/sdk/menu-above.js";
import { Captions, roomJukeboxChannel, type JukeboxChannel } from "../../vendor/nswp/sdk/music.js";
import { createAsk } from "./ask.js";
import { savedStories, type StoryStore } from "../../vendor/nswp/sdk/dialogue.js";
import site from "virtual:site";
import configJson from "../../world.json";
import clientNamesJson from "./client-names.json";
import type { BuildScene, PortalOptions, SceneContext, WorldConfig } from "./types.js";

interface TestHooks {
  /** What is solid here, and where one may sit (`ctx.solid`, `ctx.seat`): for a trial. */
  solids?: () => readonly Footprint[];
  seats?: () => readonly Seat[];
  /** Where the visitor sits, whether they are being walked to a seat, and how far the seated view is down. */
  seating?: () => { place: { seat: number; place: number } | null; going: boolean; drop: number };
  /** A trial's: a kit bench at (x, z) facing `facing`, `length` long (`ctx.bench`), with its own words if given. Its seat's index. */
  addSeat?: (x: number, z: number, facing: number, says?: string, length?: number) => number;
  /** A trial's: words asked for as a scene asks (`ctx.ask`). */
  askFor?: SceneContext["ask"];
  /** A trial's: a plain figure at (x, z) that talks this conversation (`ctx.talk`), as a scene would make one; its talk. */
  addTalk?: (x: number, z: number, conversation: import("../../vendor/nswp/sdk/dialogue.js").Conversation, name?: string) => Talk;
  /** Each character that talks here (`ctx.talk`), in the order made: its panel, and whether its face is speaking (null: no face, or one that doesn't say). */
  talks?: () => (TalkView & { speaking: boolean | null })[];
  /** Where a line of the i-th talk's panel is in the room (its index, or its words), or null. */
  talkLine?: (i: number, line: number | string) => [number, number, number] | null;
  /** Where what the visitor holds shows on the page, in pixels (the kit's `Presence.heldOnView`). */
  heldOnView?: () => { x: number; y: number; w: number; h: number } | null;
  /** A trial's: the world's own `update` throws every frame from now on (true), or is its own again (false). */
  breakWorldUpdate?: (on: boolean) => void;
  /** A trial's: how many frames have been drawn since the world opened. */
  framesDrawn?: () => number;
  /** A phone's stick and buttons: what is showing, and where. */
  touchPad?: () => ReturnType<TouchPad["info"]>;
  /** The kit's crouch now: down, and how far the eye is down in metres. */
  crouch?: () => { down: boolean; drop: number };
  /** How a brisk scene's visitor is held now (`feel`), or null where the usual movement is on. */
  brisk?: () => { feet: number; tall: number; down: boolean; airborne: boolean; zoom: number; slow: boolean } | null;
  /** Whether this page asks before it is left while a round is played (the top page does), and holds the game's keys now. */
  keepOpen?: () => { asks: boolean; holding: boolean };
  /** How the visitor plays now, as the controls were told (`controls.moving()`): for a trial. */
  moving?: () => string;
  /** Whether a client above has the menu, so this page draws none. */
  menuAbove?: () => boolean;
  /** Whether this page draws the chat's pane by itself, its client having the rest of the menu. */
  chatPane?: () => boolean;
  marks?: () => { ring: [number, number] | null; dot: [number, number] | null; dots: number; turns: number };
  /** The way they are walking: each spot still ahead. */
  path?: () => number[][];
  jump?: { jump(): boolean; readonly height: number; readonly airborne: boolean };
  state: Record<string, unknown>;
  /** What this place sounds like: cues, its music, and the visitor's own. */
  sounds?: unknown;
  /** Game controls on a desk: the mouse looks, keys walk. */
  fps?: Fps;
  /** The menu on a flat screen. */
  hud?: { readonly open: boolean; setOpen(open: boolean): void };
  /** The visitor's camera: what it has taken. */
  camera?: Camera;
  /** What the visitor's hands are doing in a headset, as the input layer reads them. */
  input?: () => unknown;
  /** Where a crossing stands: arriving in the chamber, its doors opening, leaving, or none. */
  crossing?: () => string;
  portals(): { label: string; destination: PortalDestination; position: number[] }[];
  goThrough(index: number): Promise<void>;
  capturePreview(width?: number): Promise<{ base64: string; width: number; height: number; bytes: number }>;
  teleport(x: number, z: number): void;
  /** Turn the visitor to face this many degrees left of −Z. */
  face(degrees: number, pitch?: number): void;
  /** Items in play, for tests: what is in the air, this visitor's health, what their item shows. */
  play?: () => unknown;
  /** Take an item in hand by its coordinate, as Hold in the bag does; "" puts it away. */
  hold?: (item: string) => Promise<unknown>;
  /** The places of the entry point the visitor came by, and whether each may be stood on. */
  entryPlaces?: () => { at: number[]; ok: boolean }[];
  /** What is under the thumb on a touch screen (the sight and the item's buttons), or null. */
  thumbs?: () => unknown;
  /** How far the view is tilted by dragging, in degrees: up is positive. */
  tilt?: () => number;
  itemUse?: () => void;
  itemSecond?: () => void;
  /** Step towards a spot on the floor, as pointing at it and selecting would. */
  step(x: number, z: number): void;
  /** Where the visitor's head is over the floor: [x, z] in metres. */
  where(): [number, number];
  /** Everything a visitor can do here: `view()` lists it, `run(id)` does one. */
  controls?: Controls;
  /** The console shown in a headset: `describe()` says what it shows, `pressLabelled(text)` presses something. */
  console?: XrConsole;
  roomInfo(): unknown;
  device?: unknown;
  /** The visitor's own panels: notes, pictures and video they hang here, and the keyboard drawn in a headset. */
  panels?: Panels;
  /** Terminals the owner brought from their home, when this is a world they are building. */
  brought?: { terminals(): unknown[]; restore(): Promise<void> };
  /** Where something named is: in the world, and as seen from the visitor's rig. */
  thing?: (name: string) => { world: number[]; local: number[] } | null;
  /** A spot on something flat, by how far across and down it is (0 to 1): where a button drawn on a panel is. */
  spot?: (name: string, u: number, v: number) => { local: number[]; screen: number[] } | null;
  screenOf?: (name: string) => number[] | null;
  /** Which way the visitor faces, in degrees left of -Z. */
  heading?: () => number;
  /** Stand a hall of doors (`ctx.useHall`) at a spot, fed these pages. */
  standHall?: (o: { at: [number, number]; heading?: number; pages: HallPage[]; look?: "plain" | "neon"; section?: string; arriving?: boolean; endWords?: string | null; sharpen?: "near" | "never"; waterMost?: number }) => boolean;
  /** A trial's: the hall it stood starts over (`again()`), fed these pages from now. */
  hallAgain?: (pages: HallPage[]) => void;
  /** The hall stood, and its standing doorways. */
  hall?: () => unknown;
}
declare global {
  interface Window {
    /** For automated tests and the preview script. Not an API for worlds. */
    __nswpTest?: TestHooks;
  }
}

/** The eye over the feet, standing, at a desk and on a phone. A headset's is its wearer's own. */
const EYE = 1.6;
const EMPTY_LAYOUT: Layout = { d: "home", room: { template: "hall", color: "#101217", accent: "#3fc584" }, items: [], createdAt: 0 };
/** Words broken into lines of about `width` letters. */
const linesOf = (text: string, width: number): string[] =>
  text.split("\n").flatMap((paragraph) => {
    const lines = [""];
    for (const word of paragraph.split(/\s+/)) {
      const line = lines[lines.length - 1]!;
      if (line && `${line} ${word}`.length > width) lines.push(word);
      else lines[lines.length - 1] = line ? `${line} ${word}` : word;
    }
    return lines;
  });
/** How wide the kit hangs a note of home.json's, in metres. */
const NOTE_WIDE = 2.2;
const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T | null;

export async function startWorld(buildScene: BuildScene): Promise<void> {
  // A headset session carried from the site before is asked for now, before anything is built, and held in the kit's
  // quiet room until the view takes it over (addViewControls). Asked for, too, where the arrival says they came from a
  // headset. Nothing happens where neither is so (the kit's docs/controls-kit.md, "Asked for at once").
  const mode = new URLSearchParams(location.search).get("crossing");
  const wormhole = mode !== "legacy";
  arriveImmersive({ ...(wormhole ? { style: "wormhole" as const } : {}), title: (configJson as unknown as WorldConfig).world.title });
  // Before anything else: read the arrival context and scrub it from the
  // address, so it can't linger in history or be read by later code (spec §4.4).
  const { context, warnings } = arrival.read();
  // The owner of this world, working on it, may have brought leave to open terminals on their own computer
  // (the NSWP repository's browser/bridge.md). It is taken out of the address at once, like the arrival context.
  // Nobody else can bring it: it is made in the owner's home, for this address, and their computer has to have
  // been told about this world too.
  const brought = somethingBrought() ? takeBrought() : null;
  watchBrought();
  const config = configJson as unknown as WorldConfig;
  // The same sign-in however a visitor came (NSWP-10, "One sign-in"): someone who opened this address themselves
  // is offered the signer this world names, which is BitLogin's unless world.json says another, or "" for none.
  configure({ defaultAirlock: config.airlock });
  // Its Airlock's client under its other names too, while it moves (client-names.json: BitPortal, to
  // bitportal.network): a world believes what its client says only from a site it names, and may be shown in a
  // frame by each of these (scripts/lib.mjs).
  try {
    const airlockSite = new URL(config.airlock).origin;
    const group = (clientNamesJson.groups as string[][]).find((g) => g.includes(airlockSite));
    if (group) configure({ trustedClients: group.filter((o) => o !== airlockSite) });
  } catch {
    // Not an address: `npm run check` says so.
  }
  // On this machine over plain http (`npm run dev`), the sign-in page refuses to be framed by an http page, and the
  // browser said so in its console, which looked broken to a newcomer (the stranger's walk, 2026-12-04, stop 12). So
  // none is offered there, and why is said once: since kit 0.124.0 a page that names none frames none. Over https, on
  // this machine or online, it is as below.
  const plainHere = location.protocol === "http:" && ["127.0.0.1", "localhost", "[::1]"].includes(location.hostname);
  if (plainHere) console.info("nswp: signing in is left out on this http address: the sign-in page can't be shown inside an http page. Over https it is offered (README, \"On your own phone and headset, before it is online\").");
  try {
    configure({ defaultSigner: plainHere ? null : config.signer === undefined ? "https://bitlogin.network/" : config.signer || null });
  } catch {
    // Not an https address: no signer is offered. `npm run check` says so.
  }

  const emulate = new URLSearchParams(location.search).get("xr") === "emulate";
  const state: Record<string, unknown> = { ready: false, world: config.world.title, arrival: context, arrivalWarnings: warnings, emulate, xr: "idle", leaving: false };
  const hooks: TestHooks = {
    state,
    portals: () => [],
    goThrough: async () => {},
    capturePreview: async () => ({ base64: "", width: 0, height: 0, bytes: 0 }),
    teleport: () => {},
    face: () => {},
    step: () => {},
    where: () => [0, 0],
    roomInfo: () => null,
  };
  window.__nswpTest = hooks;
  if (emulate) {
    // A pretend Meta Quest 3, for trying VR without a headset.
    const { XRDevice, metaQuest3 } = await import("iwer");
    const device = new XRDevice(metaQuest3, { stereoEnabled: false });
    device.installRuntime({ forceInstall: true });
    hooks.device = device;
  }

  // ------------------------------------------------------------- the stage
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(innerWidth, innerHeight);
  renderer.xr.enabled = true;
  renderer.xr.setReferenceSpaceType("local-floor");
  $("stage")!.append(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(config.sky ?? "#04070b");
  // The far plane is a long way off: the ground a home stands on runs to a horizon.
  const camera = new THREE.PerspectiveCamera(70, innerWidth / innerHeight, 0.05, 700);
  camera.position.set(0, EYE, 0);
  const rig = new THREE.Group();
  rig.add(camera);
  scene.add(rig);

  // Arrive where the visitor asked to, or at the main entrance.
  const entryName = context?.entry && config.entryPoints[context.entry] ? context.entry : "main-entrance";
  const entry = config.entryPoints[entryName] ?? { position: [0, 0, 4] as [number, number, number], yaw: 0 };
  rig.position.set(...entry.position);
  rig.rotation.y = THREE.MathUtils.degToRad(entry.yaw ?? 0);
  state.entryPoint = entryName;
  // A refresh is not an arrival: whoever was here is put back where they stood, facing the way they faced.
  // Someone changing this world refreshes it all day.
  const stay = createStay();
  const stood = context || brought?.fresh ? null : stay.before;
  if (stood) {
    rig.position.x = stood.x;
    // On the floor they stood on, which may not be the main entrance's: their head is that and their own height.
    if (stood.y !== undefined) rig.position.y = stood.y;
    rig.position.z = stood.z;
    rig.rotation.y = THREE.MathUtils.degToRad(stood.yaw);
  }
  state.stood = !!stood;
  /** The height of the floor they stand on: the rig's, with no jump, crouch or seat on top (set where the floor is). */
  let standingOn = rig.position.y;
  const keepPlace = () => stay.keep({ x: rig.position.x, y: standingOn, z: rig.position.z, yaw: THREE.MathUtils.radToDeg(rig.rotation.y), headset: renderer.xr.isPresenting });
  addEventListener("pagehide", keepPlace);
  setInterval(keepPlace, 1000);

  const parsed = parseLayoutEvent(site.layout);
  const layout = parsed.ok ? parsed.value : EMPTY_LAYOUT;
  // Away from the world's own address (localhost, a test deployment), this
  // site's own pictures are fetched from where the page is. The hash check stays.
  const own = config.world.url;
  if (!own.startsWith(`${location.origin}/`)) {
    for (const item of layout.items) {
      if (item.type === "frame" && item.args[0]?.startsWith(own)) item.args[0] = `${location.origin}/${item.args[0].slice(own.length)}`;
    }
  }
  state.layoutWarnings = parsed.warnings.map((w) => w.message);

  // ------------------------------------------------------------- the controls
  // One list of what a visitor can do here. The HUD draws it on a flat screen
  // and the console draws it in a headset; neither has any logic of its own.
  // The console takes this world's accent unless the visitor has chosen a look.
  // world.json's `controls` says how much room they take; a scene can change that as it goes.
  const controls = createControls({ title: config.world.title, address: new URL(config.world.url).host, theme: { accent: layout.room.accent }, ...(config.ui !== undefined ? { ui: config.ui } : {}), ...config.controls });
  // The visitor's menu. Shown in its client's frame, this world asks the page above whether it has the menu
  // (`portAbove`). If it does, this page draws none: it describes itself upward and takes presses back, and the
  // client's bar, Home and pins are the visitor's own, the same as in every other world. If not, or nothing is said in
  // time, the menu is drawn here, from a file of this build's own fetched only then. Before this the template always
  // drew its own, inside its client's, with no Home.
  // What this world says of the things every place has and only it can run, filled in as each part starts below.
  const facts: { room?: () => MenuState["room"]; named?: () => boolean; guest?: () => boolean; signIn?: () => MenuState["signIn"]; holding?: () => string; items?: ItemsRule; hum?: () => boolean } = {};
  // While someone waits in a headset the start is made in pieces, with a frame of the stars between (`pauseForStars`).
  // A press in their client's menu can then come in between: it is kept until all it leads to stands.
  let allStand = false;
  let stands = () => {};
  const allThere = new Promise<void>((resolve) => (stands = () => ((allStand = true), resolve())));
  /** Every part is made (`ctx.stands`): the world's programs are still to come. */
  let partsThere = () => {};
  const partsStand = new Promise<void>((resolve) => (partsThere = resolve));
  // And no key or press reaches the page while the stars are held: it would find a door before the visitor has seen the
  // world. Without the stars every press goes through, as before.
  const presses = ["pointerdown", "pointermove", "pointerup", "click", "dblclick", "contextmenu", "wheel", "touchstart", "touchmove", "touchend", "keydown", "keyup"];
  const notYet = (e: Event) => {
    if (starsHeld()) return e.stopImmediatePropagation();
    if (allStand) for (const type of presses) removeEventListener(type, notYet, { capture: true });
  };
  for (const type of presses) addEventListener(type, notYet, { capture: true });
  const above = portAbove(controls, {
    state: () => ({
      headset: { supported: state.vrSupported === true, presenting: renderer.xr.isPresenting },
      ...(facts.room ? { room: facts.room() } : {}),
      named: facts.named?.() ?? false,
      guest: facts.guest?.() ?? false,
      signIn: facts.signIn?.() ?? "none",
      holding: facts.holding?.() ?? "",
      ...(facts.items ? { items: facts.items } : {}),
      hum: facts.hum?.() ?? false,
    }),
    // The client's own "Sign out here" was pressed: what signs for them here is locked, and they are a guest again.
    signOut: () => {
      if (signerNamed()) worldSigner().lock();
    },
    // What this world says of itself in Help.
    help: () => config.world.summary ?? "",
    home: () => void allThere.then(() => goHome()),
  });
  // One menu, never two: this world's own where nobody above has it, none where its client has.
  const hud = keepMenu(controls, above, async (only) => {
    const { mountMenu, portHere } = await import("../../vendor/nswp/sdk/menu.js");
    return mountMenu(portHere(controls), only ? { only } : {});
  });
  await hud.ready;
  hooks.controls = controls;
  hooks.hud = hud;
  hooks.menuAbove = () => above.has;
  hooks.chatPane = () => hud.chatPane;
  // A game a slip of the fingers can't close (nswp-sdk/keep-open), as in the kit's own worlds: asked about before the
  // page is left while a round is played (`ctx.controls.setPlaying`), the game's keys held in full screen at a desk,
  // and the browser's Ctrl shortcuts for them refused while they are in use. Only the top page asks and holds: under a
  // client, the client's page does both on this world's word, and the refusing alone runs here.
  const topPage = (() => {
    try {
      return window.top === window;
    } catch {
      return false;
    }
  })();
  const atDesk = () => controls.moving() === "intense" || controls.moving() === "casual";
  /** The game's keys are in use: at a desk, while a round is played or this world means something by them. */
  const keysInUse = () => atDesk() && (controls.view().playing || padMeanings(controls).meant().length > 0);
  const keptOpen = topPage ? keepOpen({ playing: () => controls.view().playing, keysInUse, atDesk, say: (w) => controls.say(w) }) : null;
  if (keptOpen) controls.onMoving(() => keptOpen.check());
  else refuseShortcuts({ keysInUse });
  hooks.keepOpen = () => ({ asks: !!keptOpen, holding: keptOpen?.holding ?? false });
  /** The kit's crouch: the view down and a slower walk while a world means crouch and it is held. Never in a headset. */
  const crouch = createCrouch(controls);
  /** The livelier way of moving, where the scene asks for it (`feel`). Made further down, with what it stands on. */
  let brisk: Brisk | null = null;
  const crouched = () => (brisk?.on ? brisk.body.down : crouch.down);
  hooks.crouch = () => (brisk?.on ? { down: brisk.body.down, drop: EYE - brisk.body.tall } : { down: crouch.down, drop: crouch.drop });
  hooks.brisk = () => (brisk?.on ? { feet: brisk.body.feet, tall: brisk.body.tall, down: brisk.body.down, airborne: brisk.body.airborne, zoom: brisk.zoom, slow: brisk.slow } : null);
  // Whether this world has the visitor's name, whether that is a guest account, and where signing in stands.
  const signedInHere = () => signerNamed() && worldSigner().state === "unlocked";
  facts.named = signedInHere;
  facts.guest = () => signedInHere() && worldSigner().guest === true;
  facts.signIn = () => {
    if (!signerNamed()) return "none";
    const signer = worldSigner();
    return signer.asking ? "asking" : signer.unanswered ? "unanswered" : signer.state === "none" ? "none" : "ready";
  };
  // Settles when the world is drawn and ready to be walked into.
  let worldOpened = () => {};
  const opened = new Promise<void>((resolve) => (worldOpened = resolve));
  // Sound: the kit's cues unless world.json names this world's own, the place's music, and the visitor's own
  // songs. The volumes are the visitor's, kept for this site. No sound file is fetched before the world is ready
  // (`fetchAfter`), so they never hold up its first picture; a cue before then is made in the browser.
  // The place's echo is a tenth of a second's work on a slow device: worked out in pieces while the stars are up.
  const echoAfter = config.acoustics !== undefined && starsHeld();
  await pauseForStars();
  const audio = THREE.AudioContext.getContext() as unknown as AudioContext;
  await pauseForStars();
  const sounds = createSounds({ context: audio, seed: config.world.title, kit: "sounds/kit/", theme: config.sounds ?? null, ...(config.acoustics !== undefined && !echoAfter ? { acoustics: config.acoustics } : {}), fetchAfter: opened });
  // The menu's own cues are its client's to play where it draws the menu: played here too, they'd be heard twice.
  const MENU_CUES: readonly string[] = ["press", "menuOpen", "menuClose", "notice"];
  addSoundControls(controls, sounds, { quiet: (cue) => above.has && MENU_CUES.includes(cue) });
  // Music from Wavlake, searched and played through the visitor's own player: a tab of its own (the kit's wavlake.ts),
  // played from https://stream.wavlake.com (in media-src, scripts/lib.mjs). Not where a client draws the menu above:
  // its page plays the visitor's music there (BitPortal's shell), and Wavlake belongs beside it.
  addWavlakeControls(controls, sounds, { hidden: () => above.has });
  facts.hum = () => sounds.hasHum;
  hooks.sounds = sounds;
  if (echoAfter) await sounds.setAcousticsInTurns(config.acoustics, pauseForStars);

  // ------------------------------------------------------------- your scene
  const gates: PortalGate[] = [];
  const ownGates: PortalGate[] = []; // made by addPortal, so animated here
  /** The halls of doors the scene stands (`ctx.useHall`), followed once the page can point at doors and go through them. */
  const halls: { hall: DoorHall; section?: string | false }[] = [];
  /** Which hall a standing doorway is in, and so what it is: a hall's doorways are in `gates` while they stand. */
  const hallOf = new Map<PortalGate, DoorHall>();
  let followLater: ((h: { hall: DoorHall; section?: string | false }) => unknown) | null = null;
  let built = false;
  /** The door to the main place, where the kit placed one: among `gates`, listed in no "Doors here". */
  let mainDoorGate: PortalGate | null = null;
  // Hands in a headset are set up further down, once there is something to point with.
  let input: XrInput | null = null;
  // What a scene hands over to be picked up, or takes back, before the headset's input is there: kept until it is.
  const toHold = createEarlyGrabs();
  /** The scene's own boards that people read (`ctx.readable`): nothing said in a headset comes up over one. */
  const readables = new Set<THREE.Object3D>();
  /** A scene's `ctx.hold` asked for before the room's presence was made: held once it is. */
  let holdLater: (() => void) | null = null;
  // ctx.heard asked for before the room's presence is made: taken up once it is (below).
  const heardLater: { name: string; fn: (k: string, v: unknown) => void; stop?: () => void; gone?: boolean }[] = [];
  const toHang: [PanelContent, Partial<PanelPlace> | undefined][] = [];
  /** The panels, once made further down: a scene asks for a panel while it is built, before they are. */
  let hangIn: Panels | null = null;
  /**
   * What a door looks into: a 360° picture of the world it leads to, seen through the doorway (spec §5.8). Only
   * a picture this site ships itself is ever shown (doors/, made by `npm run doors`), so nothing is asked of the
   * world a door leads to until someone goes there. It is checked against its hash before it is drawn, and a
   * door with none keeps its field of light.
   */
  /** The doors in the Travel tab: made once the scene is built and its doors are known (below). */
  let doorList: DoorControls | null = null;
  const lookedThrough = new Set<PortalGate>();
  /** What each door's place offers, as `npm run doors` noted it: the tiles beside it, and its details in Travel. */
  const offeredBy = new Map<PortalGate, Offer[]>();
  /** Where each door leads, as noted, for its details before relays have named it. */
  const placeOf = new Map<PortalGate, string>();
  /** What each door's place is called, as noted, for its details before relays have named it. */
  const titleOf = new Map<PortalGate, string>();
  const doorWindows: THREE.Object3D[] = [];
  /** Each door's window, once its picture is shown: its water ripples where someone goes through. */
  const windowOf = new Map<PortalGate, THREE.Mesh>();
  /** Each door's picture as `npm run doors` noted it, by its hash: handed on in the door's card. */
  const pictureOf = new Map<PortalGate, string>();
  const showThrough = (which: PortalGate[]) => {
    for (const gate of which) {
      if (lookedThrough.has(gate) || !gate.destination.naddr) continue;
      let hash: string | undefined;
      try {
        const to = decodeNaddr(gate.destination.naddr);
        const coordinate = to.kind === WORLD_KIND ? `${WORLD_KIND}:${to.pubkey}:${to.identifier}` : "";
        hash = site.doors?.[coordinate];
        // What kind of place it leads to, on its sign: its own word, noted when `npm run doors` last asked.
        gate.setCategory(site.kinds?.[coordinate]);
        // And whether items are part of play there (NSWP-17): told on the sign, before anyone goes in.
        // Its rule, and its own lists where it named any: "Only some items here" (NSWP-17, "A world's lists").
        gate.setItems({ items: site.carried?.[coordinate], ...site.listed?.[coordinate] });
        // And what it offers (NSWP-01): the kit's tiles beside the door, lit for what its announcement said and dark
        // for what it didn't. A door nobody has asked about has none.
        const said = site.offered?.[coordinate];
        const rule = site.carried?.[coordinate];
        const items = (ITEM_RULES as readonly string[]).includes(rule ?? "") ? (rule as ItemsRule) : undefined;
        if (said) {
          const offers = worldOffers({ modes: said.modes, capabilities: said.capabilities, ...(items ? { items } : {}), ...(said.access ? { access: said.access } : {}) });
          gate.setOffers(offers);
          offeredBy.set(gate, offers);
        }
        const noted = site.places?.[coordinate];
        if (noted) placeOf.set(gate, noted);
        const called = site.titles?.[coordinate];
        if (called) titleOf.set(gate, called);
      } catch {
        /* not an address this page can read */
      }
      if (!hash) continue;
      pictureOf.set(gate, hash);
      lookedThrough.add(gate);
      const sha256 = hash;
      void (async () => {
        try {
          const res = await fetch(new URL(`doors/${sha256}.webp`, document.baseURI));
          if (!res.ok) return;
          const bytes = new Uint8Array(await res.arrayBuffer());
          if (!checkPreviewBytes({ url: res.url, type: "pano", sha256 }, bytes).ok) return;
          // Decoded off the page's thread, and uploaded as it is (the kit's `decodePanorama`): an <img> is decoded
          // again on the main thread at upload.
          const texture = await decodePanorama(bytes);
          // Still water under reduced motion, as the visitor's theme says.
          const shown = gate.showThrough(texture, { motion: () => controls.theme.motion });
          // Its light in its own picture's colour (NSWP docs/plans/door-glow-from-its-picture.md), unless world.json's
          // `doorGlow` is "accent": this world's colour for every door, as before.
          const average = config.doorGlow === "accent" ? null : pictureAverage(texture.image as CanvasImageSource);
          const glow = average ? doorGlowOf(average) : null;
          if (glow) gate.setGlow(glow, { fade: controls.theme.motion ? DOOR_GLOW_FADE_S : 0 });
          windowOf.set(gate, shown);
          doorWindows.push(shown);
          state.doorsShown = ((state.doorsShown as number | undefined) ?? 0) + 1;
        } catch {
          /* the doorway keeps its field of light */
        }
      })();
    }
  };
  // What this world does with the things visitors carry (NSWP-17). Left out of world.json they work here, as in any
  // world that says nothing; `"items": "none"` turns them off; `"play"` says they are the game. A bag shows the things
  // in it, each drawn from its own model, so the items are made for the Bag tab in a world with no items too.
  const itemsRule = cleanItemsRule((config.world as { items?: unknown }).items);
  // This world's own lists of the items it takes (`items_only`, `items_refused` in world.json; NSWP-17, "A world's
  // lists"): an item they refuse is drawn on nobody here, does nothing, and says "Not allowed here" in its holder's Bag.
  const itemLists = cleanItemLists(config.world).lists;
  // Items being tried before they are signed (`npm run try-item`): only on this machine (`isTryingHost`), from the
  // try/ folder that `npm run dev` serves and `npm run build` leaves out. The Bag shows each as "Try: …", seen only by
  // you; one is never put in a bag or said to the room (NSWP-17, "Trying an item before it is published").
  const trying = isTryingHost(location.hostname) ? await triedHere() : [];
  const items = createItems({ relays: config.relays, ...(trying.length ? { trying } : {}) });
  // Items in play, for the scene's own code (the kit's world-play.ts), where items are in play and there are rooms:
  // made before the room that runs them, so a scene can listen from its first line; each call asks for the play as it
  // is then, and what comes to rest is handed on by the room.
  let playNow: Play | null = null;
  const landedFns = new Set<(l: Landed) => void>();
  let meNow: () => string | null = () => null;
  // The room as a jukebox needs it (`ctx.jukeboxChannel`): none until the room is made, then one for each room.
  let jukeboxNow: () => JukeboxChannel | null = () => null;
  // The room's presence, once it is made further down (`ctx.presence.heads()` reads it): null until then.
  let presenceNow: Presence | null = null;
  const scenePlay: WorldPlay | null = itemsRule === "play" && config.world.capabilities?.includes("rooms") ? worldPlay(() => playNow, { items, listen: (fn) => void landedFns.add(fn), me: () => meNow() }) : null;
  // Scores and achievements, where world.json names boards or achievements (NSWP-15, NSWP-16): kept on the device as
  // they are earned, and posted or shown only at the visitor's own press. As the kit's own worlds keep them.
  const worldId = `${WORLD_KIND}:${site.publisher ?? ""}:${config.world.d}`;
  const counted = () => (signedInHere() && worldSigner().more.includes("follows") ? (worldPeople().follows() ?? []) : []);
  const scores: Scores | null = config.boards?.length
    ? createScores({ world: worldId, worldUrl: location.origin, boards: config.boards, relays: config.relays, hand: { pubkey: () => (signedInHere() ? worldSigner().pubkey : null), sign: (world, board, score, said) => worldSigner().score(world, board, score, said) }, counted, publish: worldPublish() })
    : null;
  const achievements: Achievements | null = config.achievements?.length
    ? createAchievements({ world: worldId, worldUrl: location.origin, list: config.achievements, relays: config.relays, hand: { pubkey: () => (signedInHere() ? worldSigner().pubkey : null), sign: (world, id, title) => worldSigner().achieve(world, id, title) }, counted, publish: worldPublish() })
    : null;
  // Their tabs: the boards, with the way to post and who else is on each; and what this visitor has earned here.
  if (scores) {
    const scoring = addScoreControls(controls, { scores, signedIn: signedInHere });
    if (signerNamed()) worldSigner().onChange(() => scoring.refresh());
  }
  if (achievements) {
    const achieving = addAchievementControls(controls, { achievements, signedIn: signedInHere });
    if (signerNamed()) worldSigner().onChange(() => achieving.refresh());
  }
  // What this world offers to put in a visitor's bag (world.json's `items_offered`, which its manifest says too), and
  // the scene's way to name a thing in the world as one of them (`ctx.offerItem`): a click or a tap on it is the one
  // press its tile in the Bag is, held and put in their bag at once where no client writes the bag.
  // Never what it refuses itself (`npm run check` and `npm run sign` refuse a world.json that offers one).
  const itemsHere = itemsOffered(config.world).filter((e) => itemAllowed({ items: itemsRule, ...itemLists }, offeredCoordinate(e)));
  let pressOffered: (item: string) => Promise<void> = async () => {};
  /** The one item they followed a link to see, once it stands near where they arrived (`itemInReach`, below). */
  let cameToSee = "";
  const offerItem = offerItemFor(controls, { offered: () => itemsHere, press: (item) => pressOffered(item) });
  // What no one walks through, and where one may sit (`ctx.solid`, `ctx.seat`): one list each for this page, which its
  // walking asks (`canStand`, below).
  const solids = createSolids();
  const seats = createSeats();
  hooks.solids = () => solids.list;
  hooks.seats = () => seats.list;
  // Sitting on them (the kit's seating, NSWP docs/plans/seats.md, part 3): each seat's words, what it does, and the
  // invisible box a press on it meets. What sitting does is made further down, once the page can walk and fade.
  const seatsHad = new Map<Seat, { says: string; onSit?: () => void; onStand?: () => void; box: THREE.Mesh; means: ReturnType<Controls["means"]> }>();
  const sitting = {
    /** Where they sit now, or null. */
    place: null as SeatPlace | null,
    /** Being walked to a seat: the place, the rest of the way, and where this leg of it ends. */
    going: null as { place: SeatPlace; route: [number, number][]; aim: [number, number] | null } | null,
    press: (_seat: Seat): void => {},
    standUp: (): void => {},
  };
  const seatBox = new THREE.BoxGeometry(1, 1, 1);
  const seatBoxLook = new THREE.MeshBasicMaterial({ visible: false });
  const addSeat = (seat: Seat, o: { says?: string; onSit?: () => void; onStand?: () => void } = {}) => {
    const before = seats.list.length;
    const remove = seats.add(seat);
    const kept = seats.list.length > before ? seats.list[seats.list.length - 1]! : null;
    if (!kept) return remove;
    // A box over the seat to press: as wide as it, half a metre deep, a little higher than it. Never seen.
    const box = new THREE.Mesh(seatBox, seatBoxLook);
    box.name = `seat-${seats.list.length - 1}`;
    const high = kept.height + 0.15;
    box.scale.set(Math.max(0.5, kept.w ?? 0.5), high, 0.5);
    box.position.set(kept.at[0], high / 2, kept.at[2]);
    box.rotation.y = (kept.facing * Math.PI) / 180;
    scene.add(box);
    const says = seatWords(o.says);
    const means = controls.means([{ meaning: "use", says, things: [box] }]);
    means.on("use", (on, which) => {
      if (on && which === box) sitting.press(kept);
    });
    seatsHad.set(kept, { says, ...(o.onSit ? { onSit: o.onSit } : {}), ...(o.onStand ? { onStand: o.onStand } : {}), box, means });
    return () => {
      if (sitting.place && seats.list[sitting.place.seat] === kept) sitting.standUp();
      remove();
      box.removeFromParent();
      means.done();
      seatsHad.delete(kept);
    };
  };
  // A kit bench in one line (NSWP docs/plans/seats.md, part 4): drawn into the world's own builder when it gives one,
  // else a mesh of its own in the room's colours, whose surface is kept in time here.
  const benchAlloys: Alloy[] = [];
  const bench: SceneContext["bench"] = (at, o = {}) => {
    const b = o.builder ?? new MeshBuilder();
    if (!o.builder) b.tone = metalTone(layout.room.color);
    const soft = b.tone.clone().lerp(new THREE.Color(layout.room.accent), 0.03);
    const made = addBench(b.at(at, o.facing ?? 0), soft, o.length !== undefined ? { length: o.length } : {});
    if (!o.builder) {
      const alloy = createAlloy(layout.room.accent, { ground: layout.room.color, gloss: 0.55 });
      benchAlloys.push(alloy);
      scene.add(b.build(alloy));
    }
    solids.add(made.footprint);
    addSeat(made.seat, { ...(o.says !== undefined ? { says: o.says } : {}), ...(o.onSit ? { onSit: o.onSit } : {}), ...(o.onStand ? { onStand: o.onStand } : {}) });
    return made;
  };
  // Glowing walls where the place ends (nswp-sdk/home `createGlowWalls`), added to the scene and kept in time here,
  // standing still for a visitor with Motion off.
  const glowWalls = new Set<GlowWalls>();
  const glowWallsOf: SceneContext["glowWalls"] = (options) => {
    const made = createGlowWalls({ ...options, motion: () => controls.theme.motion });
    scene.add(made.group);
    glowWalls.add(made);
    const dispose = made.dispose;
    made.dispose = () => {
      glowWalls.delete(made);
      dispose();
    };
    return made;
  };
  // Characters that talk (`ctx.talk`), moved each frame; and the visitor's stories, in their saves, once asked for.
  const talks = new Set<Talk>();
  const talksUp: Talk[] = [];
  /** Those with their panel up now: kept in one list, since it is asked for several times a frame. */
  const openTalks = (): readonly Talk[] => {
    talksUp.length = 0;
    for (const talk of talks) if (talk.isOpen) talksUp.push(talk);
    return talksUp;
  };
  const talkFaces = new Map<Talk, { speaking(seconds: number): void; isSpeaking?: boolean }>();
  let stories: Promise<StoryStore> | null = null;
  // A scene may query its controls synchronously in buildScene. Keep editor
  // input blocked until controllers, panels and the crossing have all mounted.
  let inputReady = false;
  const monitor = createPerformanceMonitor(renderer, scene, {
    blocked: () => !!ctx.editingBlocked?.(true) || !!ctx.crossingActive?.(),
  });
  // Words the scene asks the visitor for (`ctx.ask`), and the console's own rows: one way, on the kit's keyboard in a
  // headset and in a box on a flat screen (ask.ts).
  const words = createAsk({ keyboard: () => (inputReady ? (panels?.keyboard ?? null) : null), presenting: () => renderer.xr.isPresenting, here: () => inputReady && crossing.state === "none" });
  // The headset taken off, or VR left: nobody is there to finish the words.
  renderer.xr.addEventListener("sessionstart", () => {
    const session = renderer.xr.getSession();
    session?.addEventListener("visibilitychange", () => void (session.visibilityState === "hidden" && words.cancel()));
  });
  hooks.askFor = (asked) => words.ask(asked);
  renderer.xr.addEventListener("sessionend", words.cancel);
  let frameAt = 0;
  const ctx: SceneContext = {
    ask: (asked) => words.ask(asked),
    monitor,
    // For a world with an editor of its own: the same five as the kit's own worlds hand theirs (NSWP sites/shared/world.ts).
    editorCovered: () => !inputReady || renderer.xr.isPresenting || hud.open || !!panels?.keyboard.open || crossing.holding,
    editMenu: (tab) => hud.setOpen(true, tab),
    closeEditor: () => hud.setOpen(false),
    visitWorld: (url, title, naddr, entryPoint) => void goLink(url, title, naddr, entryPoint),
    editorXR: () => renderer.xr,
    // A game's HUD: the same five as the kit's own worlds hand theirs.
    gameArm: () => inputReady ? xrConsole.gameAnchor : undefined,
    gameHealth: () => playNow?.health,
    gameItems: () => itemsRule !== "none",
    itemUsesPress: () => !!playNow?.does?.use,
    crossingActive: () => inputReady && crossing.state !== "none",
    gamePosition: () => rig.position,
    // How a brisk scene's visitor is held (`feel`), as the kit's own worlds hand it theirs.
    briskBody: () => (brisk?.on ? brisk.body : null),
    crouchDives: () => !!brisk?.dives,
    closerLook: () => (brisk?.on ? brisk.zoom : 1),
    plantBody: () => {
      if (!brisk?.on) return;
      brisk.endZoom();
      brisk.plant();
      rig.position.y = standingOn + brisk.body.raised - seatDrop;
    },
    get frameAt() { return frameAt; },
    get comfort() { return input?.comfort; },
    editorRayBlocked: (slot) => {
      if (!inputReady || !controllers[slot]) return true;
      aimFrom(controllers[slot]);
      return !!(xrConsole.pick(raycaster) || panels?.pick(raycaster) || crossing.pick(raycaster));
    },
    editorPaletteOpen: () => inputReady && paletteOpen(),
    editingBlocked: (allowPalette = false) => !inputReady || (xrConsole.open && !(allowPalette && paletteOpen())) || !!panels?.keyboard.open || !!panels?.library.showing || crossing.holding,
    editView: (change, landing) =>
      faded(() => {
        stroll.stop();
        change();
        if (landing && canStand(...landing)) putHead(...landing);
      }),
    offerItem: (thing, item) => offerItem(thing, item),
    solid: (footprint) => solids.add(footprint),
    seat: (seat, options) => addSeat(seat, options),
    talk(t) {
      const talk = addTalk(controls, {
        who: t.who,
        name: t.name,
        conversation: t.conversation,
        ...(t.says ? { says: t.says } : {}),
        ...(t.show ? { show: t.show } : {}),
        ...(t.face ? { face: t.face } : {}),
        // One story for each world, in the visitor's own saves: the save is theirs, so `visitor` isn't part of it.
        host: { ...t.host, world: config.world.d, visitor: "visitor", store: (stories ??= savedStories(worldSaves())) },
        camera,
        parent: scene,
        presenting: () => renderer.xr.isPresenting,
      });
      talks.add(talk);
      if (t.face) talkFaces.set(talk, t.face);
      return talk;
    },
    bench,
    glowWalls: glowWallsOf,
    jukeboxChannel: () => jukeboxNow(),
    // Where the room's others are (`ctx.presence.heads()`): none before the room's presence is made.
    presence: { heads: () => presenceNow?.roomHeads() ?? [] },
    // A value of the world's own, said to the room (the kit's `presence.say`): nothing said before its presence is made.
    say: (name, value) => presenceNow?.say(name, value) ?? false,
    heard: (name, fn) => {
      if (presenceNow) return presenceNow.heard(name, fn);
      // Asked while the scene builds, before the room's presence is made: taken up as it is.
      const later: { name: string; fn: typeof fn; stop?: () => void; gone?: boolean } = { name, fn };
      heardLater.push(later);
      return () => {
        later.gone = true;
        later.stop?.();
      };
    },
    grabbable: toHold.grabbable,
    letGo: toHold.letGo,
    readable(object) {
      readables.add(object);
      return () => void readables.delete(object);
    },
    hold(thing, how, does) {
      // Held as soon as the room's presence is made: a scene built before it holds on its first frame there.
      const held: { now: OwnHold | null; gone: boolean } = { now: null, gone: false };
      const start = () => {
        if (!held.gone && presenceNow) held.now = presenceNow.holdOwn(thing, how, does);
      };
      if (presenceNow) start();
      else holdLater = start;
      return {
        get side() {
          return held.now?.side ?? presenceNow?.heldSide ?? "right";
        },
        release() {
          held.gone = true;
          held.now?.release();
        },
      };
    },
    panel(content, place) {
      if (hangIn) hangIn.open(content, { ...(place ? { place } : {}), keep: false });
      else toHang.push([content, place]);
    },
    scene,
    camera,
    rig,
    renderer,
    drawnWith: { renderer, camera },
    pause: pauseForStars,
    stands: partsStand,
    // The kit's own signs in a world are the doors' and stand with them; every other sign is the scene's to know.
    standing: () => ({ doors: gates.map((g) => ({ group: g.group, main: g === mainDoorGate })), signs: [] }),
    config,
    layout,
    controls,
    sounds,
    acoustics: (acoustics: unknown) => sounds.setAcoustics(acoustics),
    audio: { context: sounds.context, music: sounds.input("music"), effects: sounds.input("effects") },
    nextMusic: () => sounds.nextPiece(),
    stopPlaylist: () => sounds.stopPlaylist?.(),
    holdMusicBack: (reason: string) => sounds.holdBack(reason),
    captions: (performer, options = {}) => new Captions(performer, document.body, { ...options, sounds }),
    arrival: context,
    play: scenePlay,
    scores,
    achievements,
    addPortal(to: PortalDestination | { coordinate: string }, opts: PortalOptions = {}) {
      let destination: PortalDestination;
      if ("coordinate" in to) {
        // A world named the way home.json names one: 37300:<its publisher's key>:<its name>.
        const target = portalTarget(to.coordinate);
        if (!target || "url" in target) throw new Error(`addPortal: "${to.coordinate}" isn't a world's coordinate (37300:<key>:<name>).`);
        destination = { naddr: encodeNaddr({ kind: WORLD_KIND, pubkey: target.pubkey, identifier: target.d, relays: relayHints(config.relays) }) };
      } else destination = to;
      const gate = createPortalGate(destination, { label: opts.label, color: opts.color ?? layout.room.accent });
      const [x, y, z] = opts.position ?? [0, 0, -3];
      gate.group.position.set(x, y, z);
      gate.group.rotation.y = THREE.MathUtils.degToRad(opts.rotation ?? 0);
      scene.add(gate.group);
      gates.push(gate);
      ownGates.push(gate);
      // A portal added later (an exit that appears, say) gets its name looked up too, and its picture.
      if (built) {
        void namePortals([gate], config.relays, state).then(() => doorList?.refresh());
        showThrough([gate]);
        doorList?.refresh();
      }
      return gate;
    },
    usePortals(more) {
      for (const g of more) if (!gates.includes(g)) gates.push(g);
      if (built) showThrough(more);
    },
    dropPortals(less) {
      for (const g of less) {
        for (const list of [gates, ownGates]) {
          const k = list.indexOf(g);
          if (k >= 0) list.splice(k, 1);
        }
        const w = windowOf.get(g);
        if (w) doorWindows.splice(doorWindows.indexOf(w), 1);
        for (const m of [offeredBy, placeOf, titleOf, windowOf, pictureOf]) m.delete(g);
        lookedThrough.delete(g);
      }
      doorList?.refresh();
    },
    useHall(hall, opts = {}) {
      const h = { hall, ...(opts.section !== undefined ? { section: opts.section } : {}) };
      halls.push(h);
      followLater?.(h);
    },
    takeDoor: (door) => void go(undefined, "chosen", undefined, door),
  };
  await pauseForStars();
  const handle = await buildScene(ctx);
  built = true;
  await pauseForStars();
  showThrough(gates);
  hooks.portals = () => gates.map((g) => ({ label: g.group.userData.label ?? "", destination: g.destination, position: g.group.getWorldPosition(new THREE.Vector3()).toArray() }));
  void namePortals(gates, config.relays, state).then(() => doorList?.refresh());

  // ------------------------------------------------------------- leaving
  // Every way out goes through an Airlock: a plain page that shows the real
  // address and waits for the visitor to agree (spec §6.2).
  // Leaving and arriving happen in the kit's chamber: the same small room at both ends of every trip. It is
  // scenery, and has nothing in it to press: the visitor's Airlock is what checks where a door really leads.
  // The crossing's room is drawn over everything where it stands. The visitor's own hands and console are drawn
  // over it: they are added to this as they are made.
  const keptInSight: THREE.Object3D[] = [rig];
  const doorWalk = createPortalWalk();
  /** Frames in which the headset itself still puts the visitor somewhere: VR begins or ends, or they recentered it. */
  let putByHeadset = 0;
  const crossing = createCrossing({
    style: wormhole ? "wormhole" : "chamber",
    showControls: () => offered,
    animated: mode === "animated" ? true : mode === "static" ? false : undefined,
    scene, camera, accent: controls.theme.accent, motion: () => controls.theme.motion, keep: keptInSight });
  hooks.crossing = () => crossing.state;
  const hostOf = (url: string | undefined) => {
    try {
      return url ? new URL(url).host : "";
    } catch {
      return "";
    }
  };
  // Whether the visitor is in the room here, and heard: it goes with them, so the next place needn't ask again.
  let travelling = (): { joined: boolean; mic: boolean } => ({ joined: false, mic: false });
  let movingNow = (): "intense" | "casual" => "casual";
  let stopWalking = () => {};
  /**
   * Through a door. Chosen from where they stand (a click, a trigger, the menu), the crossing's room comes up round
   * them first, naming where the door says it leads. Walked into, there is nothing to bring up: they are already
   * going through it, so they go. Either way their Airlock shows the real address next.
   */
  /**
   * The doorway they went into, while the page waits on the browser to take them through it. Let go of when the door
   * didn't open (`stayed`: a step back out of it, on the side they came from, and a line saying so), or, walked into,
   * once they walk a metre away from it: never a door that stays dead for the rest of a visit (NSWP
   * docs/backlog/door-didnt-open.md), as the kit's own worlds do.
   */
  let waitingOn: THREE.Object3D | null = null;
  let cameFrom = 1;
  let generation = 0;
  let unanswered = false;
  const watch = (door?: THREE.Object3D, contact?: Contact, link = false) => {
    waitingOn = door ?? null;
    if (door) cameFrom = contact?.side ?? fromDoorway(door, camera.getWorldPosition(new THREE.Vector3()));
    const id = ++generation;
    return {
      stayed: (why: StayedWhy) => { if (id === generation) letGo(why, link); },
      unanswered: () => { if (id === generation && state.left === "walked") unanswered = true; },
    };
  };
  /** `why` it didn't open, or null where they walked away from it by themselves. */
  const letGo = (why: StayedWhy | null, link = false) => {
    if (!state.leaving) return;
    const door = waitingOn;
    generation++;
    unanswered = false;
    doorWalk.reset();
    crossing.preview({ cover: false });
    waitingOn = null;
    state.leaving = false;
    document.body.classList.remove("leaving");
    if (crossing.state === "leaving" || crossing.state === "shut") crossing.dismiss();
    if (!why) return;
    if (door) stepOutOfDoor(door, rig, camera, cameFrom);
    // Nothing is said to someone who chose to stay, or whom their browser has told already.
    const line = stayedLine(why, link ? "link" : door ? "door" : "row");
    if (line) controls.say(line);
  };
  /** `listed`, with no gate: a hall's door taken from a list of the scene's own (`ctx.takeDoor`), whether or not its doorway stands. */
  const go = async (gate: PortalGate | undefined, how: "chosen" | "walked" = "chosen", contact?: Contact, listed?: HallDoor) => {
    if (!allStand) await allThere;
    if (gate && (!shown(gate) || !gate.group.parent || !gates.includes(gate))) return;
    // The door to the main place goes as the Travel tab's first row does.
    if (gate && gate === mainDoorGate) return goMain(contact);
    const hallDoor = listed ?? (gate ? hallOf.get(gate)?.doorOf(gate) : null);
    const leadsTo = gate?.destination ?? hallDoor?.destination;
    if (!leadsTo || state.leaving) return;
    state.leaving = true;
    state.left = how;
    stopWalking();
    sounds.play("cross");
    const watcher = watch(gate?.group, contact);
    if (wormhole && how === "walked") crossing.coverNow();
    if (wormhole) presenceNow?.setTransit(true);
    // Legacy water remains reactive. Glass never announces travel before the Airlock.
    const w = gate && windowOf.get(gate);
    if (w) ripplePortal(w, camera.getWorldPosition(new THREE.Vector3()));
    // A hall's doorway is named as its sign names it, and may lead to a world known only by its address on Nostr.
    if (how === "chosen") await crossing.leave({ title: hallDoor?.label ?? String(gate?.group.userData.label ?? "another place"), address: hostOf(leadsTo.url) || (hallDoor ? "a world on Nostr" : "") });
    if (!wormhole) document.body.classList.add("leaving");
    // A hall's door may lead to a page of the scene's own site: the scene says where, or has opened it itself (null).
    let to: PortalDestination | null = leadsTo;
    if (hallDoor && handle.openDoor) {
      try {
        to = handle.openDoor(hallDoor, renderer.xr.isPresenting);
      } catch (error) {
        return watcher.stayed(whyStayed(error));
      }
      if (!to) return;
    }
    // What the door shows of where it leads, for a browser that takes doors itself to show on its Airlock's page
    // (the kit's `doorCard`; NSWP docs/backlog/the-door-card.md): its sign and its picture by hash, and for a hall's
    // door the summary of its announcement where the kit checked it names this place, and the announcement itself.
    const hash = gate && pictureOf.get(gate);
    const card = doorCard({
      // Its sign as relays named it, or as `npm run doors` noted it before they have.
      title: hallDoor?.label || (gate && (String(gate.group.userData.label ?? "") || titleOf.get(gate))) || "",
      ...(hallDoor
        ? { summary: checkHallDoor(hallDoor).world?.summary, image: hallDoor.picture, announcement: hallDoor.announcement }
        : hash ? { image: { url: new URL(`doors/${hash}.webp`, document.baseURI).href, sha256: hash } } : {}),
    });
    await portal.go(to, { xrSession: renderer.xr.getSession(), ...travelling(), moving: movingNow(), ...watcher, card }).catch((error) => watcher.stayed(whyStayed(error)));
  };
  const goHome = async () => {
    if (!allStand) await allThere;
    const back = arrival.returnAirlock();
    if (!back || state.leaving) return;
    state.leaving = true;
    sounds.play("cross");
    await crossing.leave({ title: "home", address: hostOf(back) });
    if (!wormhole) document.body.classList.add("leaving");
    const watcher = watch();
    await portal.home({ xrSession: renderer.xr.getSession(), ...travelling(), moving: movingNow(), ...watcher }).then((went) => { if (!went) watcher.stayed("failed"); }, (error) => watcher.stayed(whyStayed(error)));
  };
  const goToDoors = async () => {
    if (!allStand) await allThere;
    const back = arrival.returnAirlock();
    if (!back || state.leaving) return;
    state.leaving = true;
    sounds.play("cross");
    await crossing.leave({ title: "your doors", address: hostOf(back) });
    if (!wormhole) document.body.classList.add("leaving");
    const watcher = watch();
    await portal.doors({ xrSession: renderer.xr.getSession(), ...travelling(), moving: movingNow(), ...watcher }).then((went) => { if (!went) watcher.stayed("failed"); }, (error) => watcher.stayed(whyStayed(error)));
  };
  // The visitor's main place (Cyberspace, under BitPortal), where their client names one: the Travel tab's first row
  // (the owner, 2026-12-03: "all travel tab UIs need to have it as the top link"), and a door to it near where they
  // arrive (below). Going shows where it leads as Home's crossing does: its title and its address's host.
  const mainPlace = arrival.mainPlace();
  const goMain = async (contact?: Contact) => {
    if (!allStand) await allThere;
    if (!mainPlace || state.leaving) return;
    state.leaving = true;
    sounds.play("cross");
    await crossing.leave({ title: mainPlace.title, address: hostOf(mainPlace.url) });
    if (!wormhole) document.body.classList.add("leaving");
    const watcher = watch(mainDoorGate?.group, contact);
    await portal.main({ xrSession: renderer.xr.getSession(), ...travelling(), moving: movingNow(), ...watcher }).then((went) => { if (!went) watcher.stayed("failed"); }, (error) => watcher.stayed(whyStayed(error)));
  };
  hooks.goThrough = async (i) => {
    const gate = gates[i];
    if (gate) await go(gate);
  };
  /**
   * Through a link someone wrote in the room's chat (the kit's `controls.chat.onFollow`; NSWP
   * docs/backlog/vr-chat-paste-and-links.md): a door chosen for the visitor by someone else, so never gone through
   * straight. The room shuts round them naming the address's host, and their Airlock shows the whole card (`ask`),
   * whatever "Ask at each door" says: where it really leads, and whether it is a world at all. A link that didn't open
   * lets them go on, with nothing to step out of. Without this, a link in the chat is only words. A world chosen in an
   * editor of the scene's own goes the same way (`ctx.visitWorld`), by its address or its Nostr address and entry point.
   */
  const goLink = async (url: string | undefined, title = "a link from the chat", naddr?: string, entryPoint?: string) => {
    if (!allStand) await allThere;
    if (state.leaving) return;
    state.leaving = true;
    state.left = "chosen";
    stopWalking();
    sounds.play("cross");
    await crossing.leave({ title, address: url ? hostOf(url) : "BitPortal" });
    if (!wormhole) document.body.classList.add("leaving");
    const watcher = watch(undefined, undefined, true);
    await portal.go({ ...(url ? { url } : {}), ...(naddr ? { naddr } : {}), ...(entryPoint ? { entryPoint } : {}) }, {
      xrSession: renderer.xr.getSession(),
      ...travelling(),
      moving: movingNow(),
      ask: true,
      ...watcher,
    }).catch((error) => watcher.stayed(whyStayed(error)));
  };
  controls.chat.onFollow((url) => void goLink(url));

  if (mainPlace) {
    // Standing in it already: the same first row, as a plain line, so the order is the same everywhere.
    const here = (() => {
      try {
        const u = new URL(mainPlace.url);
        return u.origin === location.origin && u.pathname === location.pathname;
      } catch {
        return false;
      }
    })();
    controls.add(
      here
        ? { id: "main", section: "travel", kind: "line", icon: "door", label: `You are in ${mainPlace.title}`, act: () => {} }
        : { id: "main", section: "travel", icon: "door", hotbar: true, label: `Go to ${mainPlace.title}`, short: mainPlace.title, act: () => void goMain() },
    );
  }

  // The way home, offered when the visitor came from a client that said where home is. Home is wherever their
  // own client starts them: its own room, or a world of theirs they chose. When that world is this one, the way
  // home leads nowhere new, and isn't offered.
  controls.add({
    id: "home",
    section: "travel",
    icon: "home",
    hotbar: true,
    label: "Go home",
    short: "Home",
    hidden: () => !arrival.returnAirlock() || arrival.atHome(),
    act: () => void goHome(),
  });
  // A world that says it can be someone's home owes them the way to their doors (NSWP-07): the place their own
  // client keeps the worlds they saved. It stands where the way home stands in every other world, for the visitor
  // whose home this is: for anyone else the way home leads there already, and one key does one thing everywhere.
  if (config.world.capabilities?.includes("home")) {
    controls.add({
      id: "doors",
      section: "travel",
      icon: "door",
      hotbar: true,
      label: "Your doors",
      short: "Doors",
      hidden: () => !arrival.returnAirlock() || !arrival.atHome(),
      act: () => void goToDoors(),
    });
  }
  state.atHome = arrival.atHome();
  controls.addSection({
    id: "help",
    label: "Help",
    icon: "help",
    // What this world says of itself first, then the kit's own words on moving: the same in every world, and kept
    // current with the kit. Moving the brisk way (`feel`), they name its keys.
    note: () => [config.world.summary, helpWords("world", !!brisk?.on)].filter(Boolean).join(" "),
  });

  // In a headset the page can't be seen, so the same controls go on a console in the scene.
  // Words asked for in the headset (a row to type in, the chat panel) come on the kit's keyboard, as in the kit's own
  // worlds: the panels make it, further down.
  const palette = (section: string) => !!section && controls.menuOf === "world" && section === handle.editorPalette?.();
  const paletteOpen = (): boolean => xrConsole.open && palette(xrConsole.section);
  const xrConsole: XrConsole = createConsole(controls, { renderer, rig, keepWrist: palette, ask: words.row, reading: () => readables });
  keptInSight.push(xrConsole.group);
  scene.add(xrConsole.group);
  hooks.console = xrConsole;
  await pauseForStars();

  // ------------------------------------------------------------- input
  const raycaster = new THREE.Raycaster();
  // Signs are sprites, and a sprite can't be tested against a ray without
  // knowing the camera. Rays from a hand controller don't set it themselves.
  raycaster.camera = camera;
  const pointer = new THREE.Vector2(2, 2); // off-screen until the pointer moves
  // A portal that is hidden, or inside something hidden, can't be used.
  const shown = (g: PortalGate) => {
    for (let o: THREE.Object3D | null = g.group; o; o = o.parent) if (!o.visible) return false;
    return true;
  };
  // Every door, in the Travel tab, through the kit's door details: chosen, a door shows its card and what its world
  // offers, as the tiles beside it do, and "Travel here" takes it the same way pointing at it does.
  // Each door's id is its own for as long as it is here: doors may be taken back (`ctx.dropPortals`), so a place in
  // the list isn't one. A hall's doorways are in the hall's own section, not here.
  const doorIds = new WeakMap<PortalGate, string>();
  let doorsMade = 0;
  const doorId = (g: PortalGate) => doorIds.get(g) ?? (doorIds.set(g, String(doorsMade++)), doorIds.get(g)!);
  doorList = addDoorControls(controls, {
    doors: () =>
      gates.filter((g) => shown(g) && !hallOf.has(g) && g !== mainDoorGate).map((g) => ({
        id: doorId(g),
        title: String(g.group.userData.label ?? titleOf.get(g) ?? "A doorway"),
        url: g.destination.url ?? placeOf.get(g) ?? "",
        // A door in a world doesn't ask whether the place's site vouches for it: the Airlock does, on the way.
        vouched: "unknown" as const,
        offers: offeredBy.get(g) ?? null,
      })),
    travel: (door) => {
      const gate = gates.find((g) => doorIds.get(g) === door.id);
      if (gate) void go(gate);
    },
  });
  // The halls of doors the scene stands (`ctx.useHall`): their doorways walked into, pointed at and gone through as
  // the scene's own are, listed in a section of their own, with what is said of each place only what the kit checked.
  const follow = (h: { hall: DoorHall; section?: string | false }) =>
    followHall(h.hall, {
      add: (gt) => {
        hallOf.set(gt, h.hall);
        if (!gates.includes(gt)) gates.push(gt);
      },
      drop: (gt) => {
        ctx.dropPortals([gt]);
        hallOf.delete(gt);
      },
      travel: (gt) => void go(gt),
      // A scene that lists its doors itself: these rows go to a menu nobody draws.
      controls: h.section === false ? createControls({ title: config.world.title, address: location.host }) : controls,
      ...(h.section ? { section: h.section } : {}),
      ratings: {
        me: () => (signedInHere() ? worldSigner().pubkey : null),
        counted: () => (signedInHere() && worldSigner().more.includes("follows") ? worldPeople().follows() : null),
      },
    });
  for (const h of halls) follow(h);
  followLater = follow;
  // A hall of doors stood where a trial says, fed the pages it gives, as a scene would stand one (`ctx.useHall`).
  hooks.standHall = (o) => {
    let pages = o.pages;
    const hall = createDoorHall({
      feed: async (cursor) => pages[Number(cursor ?? 0)] ?? { doors: [], next: null },
      device: () => (renderer.xr.isPresenting ? "headset" : currentForm() === "touch" ? "phone" : "desk"),
      ...(o.look ? { look: o.look } : {}),
      motion: () => controls.theme.motion,
      ...(o.arriving ? { arriving: true } : {}),
      ...(o.sharpen ? { sharpen: o.sharpen } : {}),
      ...(o.waterMost !== undefined ? { waterMost: o.waterMost } : {}),
      // The trial's words over an empty hall's end (null: none), and the kit's once a door stands.
      ...(o.endWords !== undefined ? { endWords: (n: number) => (n === 0 ? o.endWords : undefined) } : {}),
    });
    hooks.hallAgain = (next) => {
      pages = next;
      hall.again();
    };
    hall.group.position.set(o.at[0], 0, o.at[1]);
    hall.group.rotation.y = o.heading ?? 0;
    scene.add(hall.group);
    ctx.useHall(hall, o.section ? { section: o.section } : {});
    hooks.hall = () => ({
      ...hall.info(),
      standing: hall.gates().map((gt) => {
        const at = gt.group.getWorldPosition(new THREE.Vector3());
        const mid = gt.target.getWorldPosition(new THREE.Vector3()).project(camera);
        return { label: hall.doorOf(gt)?.label ?? "", at: at.toArray().map((n) => Math.round(n * 100) / 100), screen: mid.z > 1 ? null : [Math.round(((mid.x + 1) / 2) * innerWidth), Math.round(((1 - mid.y) / 2) * innerHeight)] };
      }),
    });
    return true;
  };
  hooks.step = (x, z) => {
    raycaster.ray.origin.copy(camera.getWorldPosition(new THREE.Vector3()));
    raycaster.ray.direction.set(x, 0, z).sub(raycaster.ray.origin).normalize();
    const spot = floorUnder();
    if (spot) stepTo(spot);
  };
  const targets = () => gates.filter(shown).map((g) => g.target);
  /** Which door a pointed-at thing is, whether or not it is near enough to choose. */
  const anyGateFor = (object: THREE.Object3D | undefined) => gates.find((g) => g.target === object) ?? null;
  const gateAt = new THREE.Vector3();
  const eyesAt = new THREE.Vector3();
  /** How far the visitor is from a door, over the floor (the kit's `floorFar`, as every page measures it). */
  const gateFar = (gate: PortalGate) => {
    camera.getWorldPosition(eyesAt);
    gate.group.getWorldPosition(gateAt);
    return floorFar(eyesAt, gateAt);
  };
  /** A door as the kit's press rule names it (`pressOf`): its number here, and how far it is over the floor. */
  const doorHit = (gate: PortalGate | null): PressHit["door"] | undefined => (gate ? { door: gates.indexOf(gate), far: gateFar(gate) } : undefined);
  /**
   * Which door a pointed-at thing is, if it is near enough to choose from where they stand: within ten feet (the
   * kit's `doorLit`, `PRESS.doorReach`). A door across the place is not lit and can't be gone through by a press, so
   * nobody leaves by a stray click on one. Walking into a doorway goes through whatever this says.
   */
  const gateFor = (object: THREE.Object3D | undefined) => {
    const gate = anyGateFor(object);
    return gate && doorLit(gateFar(gate)) ? gate : null;
  };
  // ------------------------------------------------------------- moving
  // Where the visitor may stand is the scene's to say (walls, edges). Movement
  // of every kind asks first, so a scene blocks all of them in one place.
  // Where the scene lets them, or along a hall of doors it stands, however far it runs.
  const walkable = (x: number, z: number) => (handle.canStand?.(x, z) ?? true) || halls.some((h) => wormhole ? h.hall.canStandThrough(x, z) : h.hall.canStand(x, z));
  const groundAllows = (x: number, z: number) => (unanswered || crossing.allows(x, z)) && walkable(x, z);
  // And nobody stands in a solid thing (`ctx.solid`: a bench, a plinth): the keys, a tap's walk, a stick and a
  // headset's step all stop at its edge, a person's width away.
  const canStand = (x: number, z: number) => groundAllows(x, z) && !solids.blocks(x, z);
  // A thing thrown goes where the ground lets it, and over a solid thing above its height, never through it.
  const canFlyThrough = (x: number, z: number, y: number) => groundAllows(x, z) && !solids.blocks(x, z, { y, pad: 0 });
  // The door to the visitor's main place, placed by the kit where the scene placed none (NSWP
  // docs/backlog/the-cyberspace-door.md), as the kit's own worlds place theirs: near the main entrance and in sight of
  // it, on clear floor, clear of the scene's own doors (`mainDoorTries`). Where nothing near is clear it stands on the
  // least blocked spot, with one line in the console. world.json's `"mainDoor": false` leaves it out, and
  // `{ "at": [x, z] }` says where it stands; its `"centrepiece"` is what the door never stands in front of.
  if (mainPlace && config.mainDoor !== false && !gates.some((g) => leadsToMainPlace(g.destination.url))) {
    const from = config.entryPoints["main-entrance"] ?? entry;
    const canSee = (x: number, z: number) => groundAllows(x, z) && !solids.blocks(x, z, { pad: 0 });
    // Nor in front of a note of home.json's as they arrive (the starter's "Welcome"), where the scene hangs them.
    const hung: THREE.Vector3[] = [];
    scene.traverseVisible((o) => void ((o as THREE.Sprite).isSprite && hung.push(o.getWorldPosition(new THREE.Vector3()))));
    const keepSeen = layout.items
      .filter((i) => i.type === "note" && hung.some((h) => h.distanceTo(new THREE.Vector3(...i.position)) < 0.05))
      .map((i) => ({ at: [i.position[0], i.position[2]] as const, half: NOTE_WIDE / 2 }));
    const exact = mainDoorSetting(config.mainDoor) || null;
    const tries = mainDoorTries({ at: [from.position[0], from.position[2]], yaw: from.yaw ?? 0, exact, centrepiece: centrepieceSetting(config.centrepiece), canStand, canSee, keepSeen, doors: gates.map((g) => g.group.getWorldPosition(new THREE.Vector3())).map((p) => [p.x, p.z] as const) });
    state.mainDoorTried = tries.filter((s) => s.why !== "not tried");
    const taken = tries.find((s) => s.why === null);
    if (taken?.leastBlocked) {
      const b = taken.leastBlocked;
      console.warn(`[nswp] The main door: no spot near the main entrance is clear, so it stands at (${taken.x}, ${taken.z}), the least blocked (${b.was}: ${b.blocked} of its ${b.of} points). Leave it clear floor in sight of the main entrance, or set "mainDoor": false in world.json.`);
    }
    if (exact && taken?.but) console.warn(`[nswp] The main door stands where world.json says, at (${taken.x}, ${taken.z}), which isn't clear: ${taken.but}.`);
    if (taken) {
      const gate = createPortalGate({ url: mainPlace.url }, { label: mainPlace.title, color: layout.room.accent, main: true });
      gate.group.name = "nswp-main-door";
      gate.group.position.set(taken.x, from.position[1], taken.z);
      gate.group.rotation.y = taken.facing === undefined ? Math.atan2(from.position[0] - taken.x, from.position[2] - taken.z) : THREE.MathUtils.degToRad(taken.facing);
      scene.add(gate.group);
      mainDoorGate = gate;
      gates.push(gate);
      ownGates.push(gate);
    }
  }
  state.mainDoor = mainDoorGate ? { x: mainDoorGate.group.position.x, z: mainDoorGate.group.position.z, to: mainPlace?.url ?? null } : null;
  const headAt = new THREE.Vector3();
  /** A headset's step still looking for its way along an edge: asked again each frame until it lands. */
  let landing: (() => void) | null = null;
  /**
   * A headset's step towards (x, z): there, or as near as the edge in the way brings them (the kit's `stepAlong`), as in
   * the kit's own worlds. Faded, for someone whose `fade` is on: it is made while the view is dark. `landed` is called there.
   */
  const stepTowards = (x: number, z: number, landed?: () => void) => {
    camera.getWorldPosition(headAt);
    const where = stepAlong(headAt.x, headAt.z, x, z, canStand);
    const [rigX, rigZ] = [rig.position.x, rig.position.z];
    const land = ([toX, toZ]: [number, number]) => {
      doorWalk.reset();
      camera.getWorldPosition(headAt);
      rig.position.x += toX - headAt.x;
      rig.position.z += toZ - headAt.z;
      landed?.();
    };
    landing = () => {
      // Moved since by something else (a stick, a turn, a door): that counts, and this step is over.
      if (rig.position.x !== rigX || rig.position.z !== rigZ) return void (landing = null);
      const at = where();
      if (!at) return;
      landing = null;
      if (input) input.jump(() => land(at));
      else land(at);
    };
    landing();
  };
  // Stepping: point at the floor and select (click, tap, trigger or pinch) to
  // stand there. It is a jump, not a slide, which is what keeps it comfortable
  // in a headset, and it is the only way to move for a visitor with no keyboard.
  const stepping = handle.stepping !== false;
  const STEP_MAX = 5;
  // A step in a headset lands at once, and the next waits as long as running there would have taken (the kit's
  // pace): nobody covers ground faster than a run, whatever they hold or wear.
  const pace = createStepPace();
  // The livelier way of moving at a desk, for a scene that asks for it (`feel`; the kit's `createBrisk`), as in the
  // kit's own worlds. It has the keys' walk, the jump, the crouch and the closer look while it is on; everywhere else,
  // and in every world that doesn't ask, they are the kit's usual ones.
  brisk = createBrisk({
    controls,
    dom: renderer.domElement,
    camera,
    eye: EYE,
    asked: () => handle.feel?.() === "brisk" && !renderer.xr.isPresenting && currentForm() !== "touch",
    covered: () => hud.open || !!panels?.keyboard.open || words.onPage || crossing.holding,
    sight: () => ({ button: !!fps?.enabled && !!playNow?.does, up: !!presenceNow?.sighting }),
    shortcuts: () => !!handle.shortcuts?.(),
    swims: () => !!handle.swims?.(),
    onCtrlCrouch: () => tellOfCtrlW((line) => controls.say(line)),
    // In the room between places the floor is that room's.
    ground: () => (crossing.state === "none" ? handle.ground : undefined),
    where: () => headXZ(),
    canStand,
    move: (dx, dz) => {
      rig.position.x += dx;
      rig.position.z += dz;
    },
    onBlocked: () => sounds.bump(),
    onJump: () => sounds.jumped(),
    onLand: () => sounds.landed(),
  });
  // On a flat screen a tap is a walk at the keys' pace, to a spot a few steps off at most (the kit's stroll).
  const stroll = createStroll({
    // Crouched, a tap's walk is slower too.
    crouched,
    // Moving the brisk way, a tap's walk goes at that pace, asking every tenth of a metre whether they may stand there.
    pace: (running) => (brisk!.afloat ? BRISK.swim : brisk!.on ? briskPace({ sprint: running, slow: brisk!.slow }, crouched()) : undefined),
    get part() {
      return brisk!.on ? BRISK.part : undefined;
    },
    where: () => {
      camera.getWorldPosition(headAt);
      return [headAt.x, headAt.z];
    },
    canStand,
    move: (dx, dz) => {
      rig.position.x += dx;
      rig.position.z += dz;
    },
    speed: 2,
    onBlocked: () => sounds.bump(),
  });
  stopWalking = () => stroll.stop();
  const floor = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const spotAt = new THREE.Vector3();
  const floorHit = new THREE.Vector3();
  /** Where the current ray meets the floor, no further than one step away. */
  const floorUnder = (): THREE.Vector3 | null => {
    if (!stepping || !raycaster.ray.intersectPlane(floor, spotAt)) return null;
    floorHit.copy(spotAt);
    camera.getWorldPosition(headAt);
    const dx = spotAt.x - headAt.x;
    const dz = spotAt.z - headAt.z;
    const far = Math.hypot(dx, dz);
    if (far < 0.3) return null;
    const most = renderer.xr.isPresenting ? STEP_MAX : TAP_REACH;
    if (far > most) spotAt.set(headAt.x + (dx / far) * most, 0, headAt.z + (dz / far) * most);
    return spotAt;
  };
  /**
   * Whether the ray reaches the floor it was last pointed at. Pointing at a thing is not pointing at the floor
   * behind it: if anything solid is in the way, the scene's own handling of that thing stands. The kit's
   * `floorIsClear`: shown, opaque things tried by their boxes, only large ones by their triangles (every triangle of
   * the scene took a third of a desk's time with a mouse over the floor of a big place).
   */
  const floorIsClear = () => floorClearOf(raycaster, floorHit, scene.children, { skip: (o) => o === reticle });
  // Where a press would take them, where they are going and the way there: drawn for this visitor and nobody else.
  const marks = createFloorMarks(controls.theme.accent);
  scene.add(marks.group);
  hooks.marks = () => marks.info();
  hooks.path = () => stroll.path.map(([x, z]) => [Math.round(x * 100) / 100, Math.round(z * 100) / 100]);
  const stepTo = (spot: THREE.Vector3, seen = false) => {
    // Seated, a step anywhere stands them first: the walk is theirs again after. And a step of their own puts aside a
    // walk to a seat.
    sitting.going = null;
    if (sitting.place) return sitting.standUp();
    // A press on the floor: the floor where the ray meets it must be seen, nothing in front of it. A step towards a door
    // (`seen`) was aimed at the door itself, which the ray met: the floor the ray last met says nothing of that, and was
    // often none at all (a level ray at a far door), so a trigger on a far door stepped nowhere (2026-12-16).
    if (!seen && !floorIsClear()) return;
    camera.getWorldPosition(headAt);
    // In a headset a step is a jump, which is what sits well there, at the pace of someone running: a press that
    // comes too soon does nothing, and the ring on the floor is dim until one would. On a flat screen it is
    // always a walk, on a phone as at a desk, with motion on or off: the same walk the keys make.
    if (renderer.xr.isPresenting) {
      if (!pace.take(Math.hypot(spot.x - headAt.x, spot.z - headAt.z))) return;
      stepTowards(spot.x, spot.z);
    } else stroll.tap(floorHit.x, floorHit.z); // where they pressed: standing, a walk there; walking, the path goes on from its end
    state.steps = ((state.steps as number | undefined) ?? 0) + 1;
  };
  const reticle = new THREE.Mesh(new THREE.RingGeometry(0.22, 0.28, 40), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, depthTest: false }));
  reticle.name = "nswp-floor-reticle";
  reticle.rotation.x = -Math.PI / 2;
  reticle.renderOrder = 5;
  reticle.visible = false;
  scene.add(reticle);

  let dragging = false;
  // A drag looks round, as in every world: sideways it turns them, up and down it tilts the view within about sixty
  // degrees, and walking brings it back level (the kit's `createDragLook`).
  const dragLook = createDragLook({ rig, camera, scale: () => lookScale() * (brisk!.on ? brisk!.look : 1) });
  hooks.tilt = () => Math.round(THREE.MathUtils.radToDeg(dragLook.pitch) * 10) / 10;
  let lastX = 0;
  let lastY = 0;
  let moved = 0;
  let downAt = 0;
  const setPointer = (e: PointerEvent) => pointer.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  // The visitor's own panels, set up further down. One taken by its bar is dragged, and the view stays still.
  let panels: Panels | null = null;
  // The room, once there is one: someone's picture over their head is pressed like anything else pointed at.
  let roomPresence: Presence | null = null;
  let itemControls: ItemControls | null = null;
  let panelDrag = false;
  // Game controls, for a visitor who turned them on: the mouse looks, keys walk, F uses. While they are on, the
  // clicks and drags below stand down.
  let fps: Fps | null = null;
  const gameControls = () => !!fps?.enabled && !renderer.xr.isPresenting;
  /** Which of the two ways the visitor is moving now, on the device they are using: it goes with them through a door. */
  movingNow = () => ((renderer.xr.isPresenting ? input?.intense : fps?.enabled) ? "intense" : "casual");
  /** Use what the middle of the view points at: a panel, or someone. Says whether there was anything to use. */
  const use = (): boolean => {
    pointer.set(0, 0);
    raycaster.setFromCamera(pointer, camera);
    const onPanel = panels?.pick(raycaster);
    // The kit's one rule (`pressOf`): a panel, then someone's picture over their head, and nothing else. Moving the
    // intense way, a door is gone through by walking into it and no other way, and the held thing fires from the
    // mouse button itself (the kit's item controls), never from "use".
    const press = pressOf("use", { ...(onPanel ? { panel: true } : {}), ...(roomPresence?.personAt(raycaster) ? { person: true } : {}) });
    if (press.does === "panel") {
      panels!.press(onPanel!);
      return true;
    }
    if (press.does === "person") {
      roomPresence?.pressAt(raycaster);
      return true;
    }
    // The one item they followed a link to see, under the dot and in reach: its card says to press it, so a press takes
    // it this way of moving too. Not while they hold it, nor while what they hold is used by the same press; nor by the
    // click that takes the mouse, which may be meant for nothing else: taking it signs their bag.
    if (!cameToSee || takingMouse() || roomPresence?.holding === cameToSee || playNow?.does?.use) return false;
    const meant = meantAt();
    if (!meant || meant.thing.name !== "nswp-item-in-reach-thing" || farFromThing(meant.thing) > 4) return false;
    void pressOffered(cameToSee);
    return true;
  };
  /** F or a click, moving the intense way (E too, the brisk way). There, a click on nothing, held, looks closer. */
  const useOrLook = (by: "click" | "key") => {
    const used = use();
    if (by === "click" && !used && !takingMouse() && !playNow?.does?.use && handle.leftFree?.() !== false) brisk!.left();
  };
  fps = createFps({ freeCursor: () => words.onPage || !!handle.freeCursor?.(), mayAsk: () => !above.has, dom: renderer.domElement, camera, rig, controls, hud, canStand, presenting: () => renderer.xr.isPresenting, onUse: useOrLook, onBlocked: () => sounds.bump(), arrived: context?.moving === "intense" && !context.immersive, crouched: () => crouch.down, brisk: () => (brisk!.on ? brisk : null) });
  hooks.fps = fps;
  renderer.domElement.addEventListener("pointerdown", (e) => {
    if (gameControls()) return;
    tappedTile = null;
    setPointer(e);
    raycaster.setFromCamera(pointer, camera);
    panelDrag = !renderer.xr.isPresenting && !!panels?.pointer("down", raycaster);
    dragging = !panelDrag;
    lastX = e.clientX;
    lastY = e.clientY;
    moved = 0;
    downAt = performance.now();
  });
  /**
   * A thing the scene said a meaning of (`ctx.controls.means`, `things`) under the pointer: the meaning, the scene's
   * words for it, the thing, and where it was met. Only the things are looked at, as doors are. As the kit's worlds.
   */
  const meantAt = (): { meaning: Meaning; says?: string; thing: THREE.Object3D; point: THREE.Vector3 } | null => {
    const list = controls.meantThings().filter((m): m is MeantThing & { thing: THREE.Object3D } => m.thing instanceof THREE.Object3D);
    if (!list.length) return null;
    const hit = raycaster.intersectObjects(
      list.map((m) => m.thing),
      true,
    )[0];
    for (let o: THREE.Object3D | null = hit?.object ?? null; o; o = o.parent) {
      const m = list.find((x) => x.thing === o);
      if (m) noteHit(raycaster, hit!);
      if (m) return { meaning: m.meaning, ...(m.says ? { says: m.says } : {}), thing: m.thing, point: hit!.point.clone() };
    }
    return null;
  };
  /** A meaning clicked on a thing out of reach: walked to first, then meant, if they got there. */
  let meaningAfterWalk: { meaning: Meaning; thing: THREE.Object3D } | null = null;
  const meantThingAt = new THREE.Vector3();
  const farFromThing = (thing: THREE.Object3D) => {
    thing.getWorldPosition(meantThingAt);
    camera.getWorldPosition(headAt);
    return floorFar(headAt, meantThingAt);
  };
  /**
   * A click, a tap or a headset's trigger on a thing: its meaning, at once where it reaches (fire reaches anywhere),
   * else walked to first. In a headset the walk is a jump, as a step is there, and it is meant on landing if they got
   * within reach. Says whether it was meant or set going. As the kit's worlds.
   */
  const meanThere = (m: { meaning: Meaning; thing: THREE.Object3D }): boolean => {
    meaningAfterWalk = null;
    const far = farFromThing(m.thing);
    if (m.meaning === "fire" || far <= MEAN_REACH) return controls.meanOn(m.meaning, m.thing), true;
    // Stopped just inside the reach, facing it: the same walk a press on the floor makes. Not nearer: a thing low
    // down, close by, is under the foot of the view, where the bar is.
    const back = (MEAN_REACH * 0.9) / far;
    const x = meantThingAt.x + (headAt.x - meantThingAt.x) * back;
    const z = meantThingAt.z + (headAt.z - meantThingAt.z) * back;
    if (renderer.xr.isPresenting) {
      if (!pace.take(far - MEAN_REACH * 0.9)) return false;
      stepTowards(x, z, () => {
        if (farFromThing(m.thing) <= MEAN_REACH + 0.25) controls.meanOn(m.meaning, m.thing);
      });
      state.steps = ((state.steps as number | undefined) ?? 0) + 1;
      return true;
    }
    stroll.to(x, z);
    meaningAfterWalk = m;
    return true;
  };
  addEventListener("pointerup", (e) => {
    dragging = false;
    if (panelDrag) {
      panelDrag = false;
      setPointer(e);
      raycaster.setFromCamera(pointer, camera);
      panels?.pointer("up", raycaster);
      return;
    }
    if (moved > 6 || renderer.xr.isPresenting || gameControls() || e.target !== renderer.domElement) return;
    // Moving the brisk way the right button looks closer, and never walks.
    if (brisk!.on && e.button === 2) return;
    // Any other press puts aside a meaning they were walking to give.
    meaningAfterWalk = null;
    setPointer(e);
    raycaster.setFromCamera(pointer, camera);
    // What the press does is the kit's one rule (`pressOf`, @nswp/core): the same order in every world and engine.
    const onPanel = panels?.pick(raycaster);
    const meant = onPanel ? null : meantAt();
    const way: PressWay = e.pointerType === "touch" ? "touch" : "click";
    const heldMs = performance.now() - downAt;
    const door = doorHit(anyGateFor(raycaster.intersectObjects(targets(), false)[0]?.object));
    const hit: PressHit = {
      ...(onPanel ? { panel: true } : {}),
      ...(meant ? { meant: { meaning: meant.meaning, far: farFromThing(meant.thing) } } : {}),
      ...(roomPresence?.play?.does?.use ? { item: { heldMs } } : {}),
      ...(roomPresence?.personAt(raycaster) ? { person: true } : {}),
      ...(door ? { door } : {}),
      floor: true,
    };
    let press = pressOf(way, hit);
    // A panel is in front of whatever is behind it.
    if (press.does === "panel") return void panels!.press(onPanel!);
    // A thing the scene said a meaning of: a click or a tap means it (take it, press it, fire at it), on that thing.
    if (press.does === "mean") return meanThere(meant!);
    // A tile tapped with a finger, which has nothing to hover with: it says what it means until the next press, as
    // it would while a mouse rested on it. It is pointed at, not pressed, so nobody walks.
    const tapped = e.pointerType === "touch" ? offerAt() : null;
    if (tapped) return void (tappedTile = tapped);
    // With something in hand that does something, a quick click at a desk is its first press, sent where they
    // clicked; a press held is still how they walk. On a touch screen a tap is a walk: the presses are under the thumb.
    if (press.does === "item") {
      if (itemControls?.tap(raycaster.ray, heldMs, e.pointerType)) return;
      // The thing in hand didn't take it after all: the press is what it would be with nothing in hand.
      const { item: _notTaken, ...rest } = hit;
      press = pressOf(way, rest);
    }
    if (press.does === "person") return void roomPresence?.pressAt(raycaster);
    if (press.does === "door") return void go(gates[press.door]!);
    if (press.does === "towards-door") {
      // A door too far off to choose: a press on it is a few steps towards it, like a press on the floor in front of it.
      gates[press.door]!.group.getWorldPosition(gateAt);
      camera.getWorldPosition(headAt);
      return void stroll.to(...reachOf(headAt.x, headAt.z, gateAt.x, gateAt.z));
    }
    const spot = floorUnder();
    if (spot) stepTo(spot);
  });
  renderer.domElement.addEventListener("pointerleave", () => pointer.set(2, 2));
  addEventListener("pointermove", (e) => {
    if (dragging && !renderer.xr.isPresenting) {
      dragLook.drag(e.clientX - lastX, e.clientY - lastY);
      moved += Math.abs(e.clientX - lastX) + Math.abs(e.clientY - lastY);
      lastX = e.clientX;
      lastY = e.clientY;
    }
    if (!gameControls()) setPointer(e);
    if (panelDrag) {
      raycaster.setFromCamera(pointer, camera);
      panels?.pointer("move", raycaster);
    }
  });

  /** A tile tapped with a finger, kept pointed at until the next press anywhere. */
  let tappedTile: { gate: PortalGate; offer: Offer } | null = null;
  /** The tile beside a door that the ray is on, and whose door it is. The ray is wherever the last aim left it. A tile is pointed at, never pressed. */
  const offerAt = (): { gate: PortalGate; offer: Offer } | null => {
    const mine = gates.filter(shown);
    const tile = raycaster.intersectObjects(mine.flatMap((g) => g.offers.targets), false)[0]?.object;
    if (!tile) return null;
    const gate = mine.find((g) => g.offers.targets.includes(tile as THREE.Mesh));
    const offer = gate?.offers.offerOf(tile) ?? null;
    return gate && offer ? { gate, offer } : null;
  };

  // In VR: a `select` from any input source, aimed at a portal.
  const rotation = new THREE.Matrix4();
  /** Point the ray where this hand points. */
  const rayFrom = (source: THREE.Object3D) => {
    rotation.identity().extractRotation(source.matrixWorld);
    raycaster.ray.origin.setFromMatrixPosition(source.matrixWorld);
    raycaster.ray.direction.set(0, 0, -1).applyMatrix4(rotation);
  };
  /** Point the ray where this hand points, and say which door it meets first, whatever its distance (`pressOf` decides). */
  const aimAnyFrom = (source: THREE.Object3D): PortalGate | null => {
    rayFrom(source);
    const hit = raycaster.intersectObjects(targets(), false)[0];
    if (hit) noteHit(raycaster, hit);
    return anyGateFor(hit?.object);
  };
  /** Point the ray where this hand points, and say which door it meets near enough to choose. */
  const aimFrom = (source: THREE.Object3D): PortalGate | null => {
    const gate = aimAnyFrom(source);
    return gate && doorLit(gateFar(gate)) ? gate : null;
  };
  const controllers: THREE.Group[] = [];
  // Pointing at the kit's menus, whole (`createMenuAim`): the button a hand means, what is lit, the light tick, and the
  // short line and dot, on what a press would act on now. As the kit's worlds.
  const menus = createMenuAim(scene, {
    crossing,
    console: xrConsole,
    // Made further down: asked for as they are used.
    get panels() { return panels ?? undefined; },
    // A conversation's lines are found as a menu's rows are.
    own: openTalks,
    tick: (hand) => input?.pulse(hand, ...MENU_AIM.tick),
    pressed: (hand) => input?.pulse(hand, ...MENU_AIM.pressed),
  });
  const triggerDown = [false, false];
  const handSide: (XRHandedness | "")[] = ["", ""];
  const rigWas = rig.position.clone();
  let rigSpeed = 0;
  // Things with a meaning and people are looked for every third frame, in turns, as a flat pointer looks for things: a
  // big place has hundreds. In between, the dot moves over the plane each was last met on. Kept for each hand by itself,
  // and nothing here is made anew each frame.
  const keptHit = (): RayHit => ({ point: new THREE.Vector3(), facing: new THREE.Vector3() });
  const keepHit = (into: RayHit) => {
    const met = lastHit(raycaster);
    if (met) into.point.copy(met.point), into.facing.copy(met.facing);
    return into;
  };
  const metDoor = keptHit();
  const metPlane = new THREE.Plane();
  let lookTick = 0;
  const lookedFor = <T,>(look: () => T | null, turn: number) => {
    const kept = [0, 1].map(() => ({ on: null as T | null, hit: keptHit(), was: -9 }));
    return (hand: number) => {
      const k = kept[hand]!;
      if ((lookTick + hand) % 3 === turn || lookTick - k.was > 3) {
        k.was = lookTick;
        k.on = look();
        if (k.on) keepHit(k.hit);
      } else if (k.on) raycaster.ray.intersectPlane(metPlane.setFromNormalAndCoplanarPoint(k.hit.facing, k.hit.point), k.hit.point);
      return k.on ? k : null;
    };
  };
  const thingFor = lookedFor(meantAt, 0);
  const personFor = lookedFor(() => roomPresence?.personAt(raycaster) ?? null, 1);
  /** What hand `i`'s trigger would meet, for `pressOf`: the press itself and the line that shows it ask the same. */
  const triggerHit = (i: number, panel: boolean, meant: ReturnType<typeof meantAt>, person: boolean, door: PressHit["door"]): PressHit => ({
    ...(panel ? { panel: true } : {}),
    ...(meant ? { meant: { meaning: meant.meaning, far: farFromThing(meant.thing) } } : {}),
    ...(roomPresence?.play?.does?.use ? { item: { hand: i === roomPresence.holdingHand } } : {}),
    ...(person ? { person: true } : {}),
    ...(door ? { door } : {}),
    floor: true,
  });
  // Which hand pointing follows when both point (`createLeadHand`): the one that last pressed, or moved of itself.
  const leadHand = createLeadHand();
  const slider = wristSlider(
    () => renderer.xr.isPresenting && paletteOpen() && !panels?.keyboard.open && !panels?.library.showing && crossing.state === "none"
      ? xrConsole.section : undefined,
    (id, value) => controls.run(id, String(value)),
  );
  renderer.xr.addEventListener("sessionend", slider.cancel);
  for (let i = 0; i < 2; i++) {
    const c = renderer.xr.getController(i);
    // A drag owns its trigger through release, even if the hand leaves the sheet.
    let captured = false;
    c.addEventListener("connected", (e) => (handSide[i] = e.data.handedness));
    c.addEventListener("disconnected", () => (handSide[i] = ""));
    c.addEventListener("selectstart", () => {
      leadHand.pressed(i);
      triggerDown[i] = true;
      captured = false;
      aimFrom(c);
      // A key of the keyboard is typed as the trigger goes down, and that press is nobody else's (`MenuAim.down`).
      if (menus.down(raycaster, i)) return;
      if (!paletteOpen()) return;
      const hit = xrConsole.pick(raycaster);
      const grab = hit && xrConsole.grabSlider?.(hit);
      if (grab) {
        const grip = renderer.xr.getControllerGrip(i);
        captured = slider.begin(i, grip.visible ? grip : c, grab);
      }
    });
    c.addEventListener("selectend", () => {
      triggerDown[i] = false;
      menus.drop(i);
      slider.end(i);
    });
    if (VISITOR_DEFAULTS.handPointers) {
      const ray = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, -5)]),
        new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6 }),
      );
      ray.name = "nswp-controller-ray";
      c.add(ray);
    }
    c.addEventListener("select", () => {
      if (captured || input?.claimed(i)) return; // that pinch picked something up; it wasn't a press
      state.lastSelect = i;
      const door = doorHit(aimAnyFrom(c)); // leaves the ray pointing where this hand points
      if (menus.up(raycaster, i)) return; // that press was the keyboard's
      // What is lit is what is pressed: the same pick (`createMenuAim`), the button just beside the ray included. While
      // the keyboard is up it is in front of everything, the console's own button included.
      const on = menus.pick(raycaster);
      if (!on && paletteOpen()) return;
      // A thing the scene said a meaning of, where this hand points ("Press the bell to start", a character that
      // talks): the trigger means it, as a click does. As the kit's worlds; before, a template world's things meant
      // nothing to a headset's trigger.
      const meant = on ? null : meantAt();
      // The same rule as a click (`pressOf`): the console and the keyboard are a panel, and the hand that holds
      // something that does something has its trigger taken by it, on anything but a panel.
      const hit = triggerHit(i, !!on, meant, !!roomPresence?.personAt(raycaster), door);
      let press = pressOf("trigger", hit);
      if (press.does === "item") {
        if (itemControls?.trigger(i)) return void input?.pulse(i, 0.4, 25);
        const { item: _notTaken, ...rest } = hit;
        press = pressOf("trigger", rest);
      }
      if (press.does === "panel" || press.does === "person" || press.does === "door") input?.pulse(i, 0.5, 30);
      if (press.does === "mean") {
        if (meanThere(meant!)) input?.pulse(i, 0.5, 30);
      } else if (press.does === "panel") {
        menus.press(on!);
      } else if (press.does === "person") roomPresence?.pressAt(raycaster);
      else if (press.does === "door") void go(gates[press.door]!);
      else if (press.does === "towards-door") {
        // A door too far off to choose: the step a press on the floor at its foot would make, just inside reach,
        // made the headset's way (a jump), facing as they were. It used to be the floor under the ray, or nothing.
        gates[press.door]!.group.getWorldPosition(gateAt);
        camera.getWorldPosition(headAt);
        const back = Math.min(1, (PRESS.doorReach * 0.9) / Math.max(1e-6, floorFar(headAt, gateAt)));
        stepTo(new THREE.Vector3(gateAt.x + (headAt.x - gateAt.x) * back, 0, gateAt.z + (headAt.z - gateAt.z) * back), true);
      } else if (press.does === "floor") {
        const spot = floorUnder();
        if (spot) stepTo(spot);
      }
    });
    rig.add(c);
    controllers.push(c);
  }
  // Sticks, grips and buttons, for visitors who have them. They add to pointing and selecting and never
  // replace it. A stick's step is the same step as a select on the floor.
  // The room and what is in hand are made further down, where this world has rooms: the headset's input asks for
  // them as it is then (`presenceNow`, above).
  input = createXrInput({
    renderer,
    scene,
    rig,
    // They left a headset moving the intense way: the same here.
    arrivedIntense: context?.moving === "intense" && !!context.immersive,
    camera,
    canStand,
    canFlyThrough,
    controls,
    pace,
    stepFrom: (i) => {
      aimFrom(controllers[i]!);
      const spot = floorUnder();
      if (spot) stepTo(spot);
    },
    // The kit's held hands for a Quest's controllers, copied beside the page at build (scripts/lib.mjs), as its sounds are.
    handsAt: "hands/kit/",
    // The light on the controllers and hands: this world's own accent, as in the kit's own worlds.
    accent: layout.room.accent,
    onMenu: () => xrConsole.setOpen(!xrConsole.open),
    // While an item with a second press is held, B or Y on its hand is that press (Reload), and the menu is the free
    // hand's. Something held that has none (a lantern), and with the console open, either hand's B or Y is the menu,
    // as before. A thing of the world's own held by `ctx.hold` is the same as a Bag item. As the kit's own worlds do.
    holding: () => (presenceNow?.heldDoes?.second ? presenceNow.holdingHand : -1),
    menuOpen: () => xrConsole.open,
    // No ring on what this hand could take while it holds an item, or while a panel or a crossing is in front.
    quiet: (slot) => presenceNow?.holdingHand === slot || !!panels?.keyboard.open || !!panels?.library.showing || crossing.state !== "none",
    onSecond: () => {
      if (presenceNow?.heldDoes?.second) presenceNow.pressSecond();
    },
    onJump: () => void jump.jump(),
    // The visitor's own way to their controls, whatever this world is showing: the menu button held (NSWP-11).
    onSummon: () => xrConsole.setOpen(true),
    // While a ray rests on the menu, a stick scrolls it and doesn't also walk or turn them.
    sticksTaken: () => xrConsole.scrolling,
  });
  toHold.begin(input);
  hooks.input = () => input!.info();

  // ------------------------------------------------------------- panels
  // Notes, pictures and video a visitor hangs for themselves, with a keyboard drawn in the headset and a way to
  // speak instead of typing. They are the visitor's own: kept in their browser, and never shown to anyone else here.
  panels = createPanels({ scene, camera, accent: controls.theme.accent, input, keep: `nswp-world:${location.pathname}:panels`, session: () => renderer.xr.getSession() });
  addPanelControls(controls, panels, { presenting: () => renderer.xr.isPresenting, kept: true });
  hooks.panels = panels;
  // Names a listener may be told to expect, as they speak to the keyboard.
  panels.keyboard.voice.names = [config.world.title, "BitPortal"];
  // A scene's own panels, asked for before the panels were made: there for every visitor, kept by none of them.
  hangIn = panels;
  for (const [content, place] of toHang) panels.open(content, { ...(place ? { place } : {}), keep: false });
  if (brought) {
    // The terminal's own code is fetched only now, and only for the owner who brought one.
    const { addBroughtTerminals } = await import("../../vendor/nswp/sdk/terminal.js");
    hooks.brought = addBroughtTerminals({ brought, controls, panels, presenting: () => renderer.xr.isPresenting, accent: controls.theme.accent });
  }
  state.brought = !!brought;
  hooks.thing = (name) => {
    const object = scene.getObjectByName(name);
    const world = object ? object.getWorldPosition(new THREE.Vector3()) : (panels?.pointOf(name) ?? null);
    return world ? { world: world.toArray(), local: rig.worldToLocal(world.clone()).toArray() } : null;
  };
  hooks.spot = (name, u, v) => {
    const object = scene.getObjectByName(name);
    if (!object) return null;
    const world = object.localToWorld(new THREE.Vector3(u - 0.5, 0.5 - v, 0));
    const at = world.clone().project(camera);
    return { local: rig.worldToLocal(world.clone()).toArray(), screen: [Math.round(((at.x + 1) / 2) * innerWidth), Math.round(((1 - at.y) / 2) * innerHeight)] };
  };
  hooks.screenOf = (name) => {
    const object = scene.getObjectByName(name);
    if (!object) return null;
    const at = object.getWorldPosition(new THREE.Vector3()).project(camera);
    return at.z > 1 ? null : [Math.round(((at.x + 1) / 2) * innerWidth), Math.round(((1 - at.y) / 2) * innerHeight)];
  };
  hooks.heading = () => Math.round(THREE.MathUtils.radToDeg(rig.rotation.y) * 10) / 10;

  // Walking into a portal also goes through it.
  const head = new THREE.Vector3();
  const local = new THREE.Vector3();
  const walkedInto = (): PortalGate | null => {
    camera.getWorldPosition(head);
    for (const g of gates) {
      if (!shown(g)) continue;
      g.group.worldToLocal(local.copy(head));
      if (Math.abs(local.x) < PORTAL_WIDTH / 2 - 0.15 && local.y > 0 && local.y < PORTAL_HEIGHT && Math.abs(local.z) < 0.25) return g;
    }
    return null;
  };
  const localB = new THREE.Vector3();
  /** Whether a straight walk over the floor goes through no doorway here: for a walk the kit makes, to a seat. */
  const clearOfDoors = (a: readonly [number, number], b: readonly [number, number]): boolean =>
    gates.every((g) => {
      if (!shown(g)) return true;
      g.group.worldToLocal(local.set(a[0], 0, a[1]));
      g.group.worldToLocal(localB.set(b[0], 0, b[1]));
      return !throughDoorway([local.x, local.z], [localB.x, localB.z], PORTAL_WIDTH / 2);
    });

  // Without a headset: W, A, S, D, and the arrow keys. Up and down walk; left and right turn. A and D step to the side.
  const keys = new Set<string>();
  addEventListener("keydown", (e) => {
    if (!(e.target instanceof HTMLButtonElement)) keys.add(e.code);
  });
  addEventListener("keyup", (e) => keys.delete(e.code));
  addEventListener("blur", () => keys.clear());
  /** A key is down that walks the intense way, where all four arrows do. */
  const walksIntense = () => ["KeyW", "KeyS", "KeyA", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].some((k) => keys.has(k));
  /** A touch screen's stick and buttons, up while a place offers them (`ctx.controls.offer({ pad })`) and they are taken. */
  const touchPad: TouchPad = createTouchPad({
    fire: (down) => {
      if (down && playNow?.does?.use) playNow.use();
      padMeanings(controls).give("fire", down);
    },
    reload: () => {
      if (playNow?.does?.second) playNow.second();
      padMeanings(controls).give("reload", true);
    },
    crouch: (down) => padMeanings(controls).give("crouch", down),
  });
  hooks.touchPad = () => touchPad.info();
  const step = new THREE.Vector3();
  const walk = (dt: number) => {
    const forward = (keys.has("KeyW") || keys.has("ArrowUp") ? 1 : 0) - (keys.has("KeyS") || keys.has("ArrowDown") ? 1 : 0);
    const strafe = (keys.has("KeyD") ? 1 : 0) - (keys.has("KeyA") ? 1 : 0);
    const turn = (keys.has("ArrowLeft") ? 1 : 0) - (keys.has("ArrowRight") ? 1 : 0);
    if (turn) {
      stroll.stop(); // a walk a tap began turns them its own way
      rig.rotation.y += turn * KEY_TURN * dt;
    }
    // A touch screen's stick: as far as it is pushed, and pushed right out, a run.
    const stick = touchPad.up ? touchPad.stick : null;
    const pushed = !!stick && (stick.x !== 0 || stick.y !== 0);
    if (brisk!.on && !forward && !strafe) {
      // A tap's walk has them, or they come to a stop.
      if (stroll.going) brisk!.halt();
      else brisk!.walk(dt, {}, rig.rotation.y);
      return;
    }
    if (!forward && !strafe && !pushed) return;
    // A walk stands a sitter up (and is theirs once they are), and takes over from a walk to a seat.
    sitting.going = null;
    if (sitting.place) return sitting.standUp();
    stroll.stop(); // the keys take over from a walk a tap began
    if (brisk!.on) {
      const sprint = keys.has("ShiftLeft") || keys.has("ShiftRight");
      return brisk!.walk(dt, { forward: forward > 0, back: forward < 0, left: strafe < 0, right: strafe > 0, sprint }, rig.rotation.y);
    }
    // The kit's own walking pace, and Shift runs, moving the casual way as it does the intense way. Crouched, a slower
    // walk and no run.
    const pace = WALK_SPEED * (crouch.down ? CROUCH_PACE : keys.has("ShiftLeft") || keys.has("ShiftRight") || (pushed && stick!.run) ? RUN : 1);
    if (forward || strafe) step.set(strafe, 0, -forward).normalize();
    else step.set(stick!.x, 0, -stick!.y).clampLength(0, 1);
    step.multiplyScalar(pace * dt).applyAxisAngle(THREE.Object3D.DEFAULT_UP, rig.rotation.y);
    camera.getWorldPosition(headAt);
    // Try the whole step, then each direction alone, so a visitor slides along a wall instead of sticking to it.
    if (canStand(headAt.x + step.x, headAt.z + step.z)) rig.position.add(step);
    else if (canStand(headAt.x + step.x, headAt.z)) rig.position.x += step.x;
    else if (canStand(headAt.x, headAt.z + step.z)) rig.position.z += step.z;
    else sounds.bump();
  };
  hooks.where = () => {
    const at = camera.getWorldPosition(new THREE.Vector3());
    return [Math.round(at.x * 100) / 100, Math.round(at.z * 100) / 100];
  };
  hooks.face = (degrees, pitch = 0) => {
    rig.rotation.y = THREE.MathUtils.degToRad(degrees);
    camera.rotation.x = THREE.MathUtils.degToRad(pitch);
  };
  // ---- Sitting on the world's seats (`ctx.seat`; NSWP docs/plans/seats.md, part 3), as the kit's own worlds do. A press
  // on a seat walks them to its front, from its sitting side, then the view fades and they are on it, facing out;
  // seated, the view is lower at a desk and on a phone (a headset's is their own), and everyone in the room is told they
  // are seated. "Stand up", or any walk, stands them in front of it, facing as they sat.
  /** The eye's drop while seated at a desk or on a phone: a crouch's (the kit's `CROUCH_DROP`). */
  const SEATED_DROP = CROUCH_DROP;
  /** How long the view takes to go dark, or come back, as they sit or stand at a desk or on a phone. */
  const SEAT_FADE_MS = 220;
  const fadeSheet = document.createElement("div");
  fadeSheet.setAttribute("aria-hidden", "true");
  Object.assign(fadeSheet.style, { position: "fixed", inset: "0", background: "#000", opacity: "0", pointerEvents: "none", transition: `opacity ${SEAT_FADE_MS}ms linear`, zIndex: "2147483000" });
  document.body.append(fadeSheet);
  /** A place change of the kit's: made while the view is dark, at a desk and on a phone as in a headset (its own fade). */
  const faded = (fn: () => void) => {
    if (renderer.xr.isPresenting) return input ? input.jump(fn) : fn();
    fadeSheet.style.opacity = "1";
    setTimeout(() => {
      fn();
      fadeSheet.style.opacity = "0";
    }, SEAT_FADE_MS);
  };
  /** Put the visitor's head at (x, z) over the floor, turned (where `facing` is given) to look that way: 0 toward +z. */
  const lookAhead = new THREE.Vector3();
  const putHead = (x: number, z: number, facing?: number) => {
    doorWalk.reset();
    if (facing !== undefined) {
      camera.getWorldDirection(lookAhead).setY(0);
      const now = Math.atan2(-lookAhead.x, -lookAhead.z);
      rig.rotation.y += THREE.MathUtils.degToRad(facing + 180) - now;
    }
    rig.updateMatrixWorld(true);
    camera.getWorldPosition(headAt);
    rig.position.x += x - headAt.x;
    rig.position.z += z - headAt.z;
  };
  const headXZ = (): [number, number] => {
    camera.getWorldPosition(headAt);
    return [headAt.x, headAt.z];
  };
  /** Where everyone else in the room stands: nobody, where this world has no room. */
  const othersAt = (): [number, number][] => presenceNow?.heads() ?? [];
  let seatDrop = 0;
  /** What the touch pad last showed, so it is drawn again only when that changes. */
  let padShown = "";
  let standing = false;
  const sitOn = (place: SeatPlace) =>
    faded(() => {
      stroll.stop();
      putHead(place.at[0], place.at[2], place.facing);
      sitting.place = place;
      presenceNow?.setSeated(true);
      seatsHad.get(seats.list[place.seat]!)?.onSit?.();
      state.seated = true;
      seatRows();
    });
  /** Stood up where they sat: no fade, as in a headset where they walked off it in their own room. */
  const leftSeat = () => {
    const place = sitting.place;
    if (!place) return;
    sitting.place = null;
    presenceNow?.setSeated(false);
    state.seated = false;
    seatsHad.get(seats.list[place.seat]!)?.onStand?.();
    seatRows();
  };
  sitting.standUp = () => {
    const place = sitting.place;
    if (!place || standing) return;
    standing = true;
    faded(() => {
      standing = false;
      const [x, z] = frontOf(place);
      putHead(x, z);
      leftSeat();
    });
  };
  sitting.press = (seat) => {
    if (sitting.place) return;
    const from = headXZ();
    const place = freePlace(seats.list, othersAt(), from, seats.list.indexOf(seat));
    if (!place) return void controls.say("Someone is sitting there.");
    // In a headset: there at once, faded, as a step there is.
    if (renderer.xr.isPresenting) return sitOn(place);
    sitting.going = { place, route: routeTo(seats.list, place, from, clearOfDoors), aim: null };
  };
  /** The free place nearest the visitor, within reach of a row: null where none is. */
  const nearFree = (): SeatPlace | null => {
    const from = headXZ();
    const p = freePlace(seats.list, othersAt(), from);
    return p && Math.hypot(p.at[0] - from[0], p.at[2] - from[1]) <= SEAT_NEAR_M ? p : null;
  };
  // Its row on the bar, for the keys, a reader and a headset's console: while a free seat is near, in its own words.
  // Added again as that changes, as every row that comes and goes is, so the menu is drawn again.
  let seatRowShows = false;
  const seatRows = () =>
    controls.add(
      {
        id: "seat-sit",
        icon: "sit",
        label: () => seatsHad.get(seats.list[nearFree()?.seat ?? -1]!)?.says ?? "Sit down",
        short: "Sit",
        hotbar: true,
        hidden: () => !!sitting.place || !nearFree(),
        act: () => {
          const p = nearFree();
          if (p) sitting.press(seats.list[p.seat]!);
        },
      },
      // And while seated, the way up leads the bar.
      { id: "seat-stand", icon: "stand", label: "Stand up", short: "Stand", hotbar: true, lead: true, hidden: () => !sitting.place, act: () => sitting.standUp() },
    );
  seatRows();
  hooks.addSeat = (x, z, facing, says, length) => {
    ctx.bench([x, 0, z], { facing, ...(says ? { says } : {}), ...(length !== undefined ? { length } : {}) });
    return seats.list.length - 1;
  };
  hooks.addTalk = (x, z, conversation, name = "Guide") => {
    // A plain figure: a body a ray can meet, standing on the floor and facing where the visitor came in.
    const who = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 1.2, 4, 12), new THREE.MeshStandardMaterial({ color: controls.theme.accent, roughness: 0.6 }));
    body.position.y = 0.82;
    who.add(body);
    who.name = "nswp-trial-talker";
    who.position.set(x, 0, z);
    scene.add(who);
    return ctx.talk({ who, name, conversation });
  };
  hooks.talks = () => [...talks].map((t) => ({ ...t.describe(), speaking: typeof talkFaces.get(t)?.isSpeaking === "boolean" ? talkFaces.get(t)!.isSpeaking! : null }));
  hooks.talkLine = (i, line) => [...talks][i]?.whereIs(line) ?? null;
  hooks.moving = () => controls.moving();
  hooks.seating = () => ({ place: sitting.place && { seat: sitting.place.seat, place: sitting.place.place }, going: !!sitting.going, drop: Math.round(seatDrop * 1000) / 1000 });
  hooks.teleport = (x, z) => {
    // A step still looking for its way ends: it would carry them off from where they were put.
    landing = null;
    doorWalk.reset();
    rig.position.x = x - camera.position.x;
    rig.position.z = z - camera.position.z;
  };

  // ------------------------------------------------------------- the room
  await pauseForStars();
  // Other visitors appear only after someone presses Join (spec §9.4).
  let presenceUpdate = (_dt: number) => {};
  let selfLook: (() => ReturnType<Presence["selfLook"]>) | undefined;
  let sayRecording: ((on: boolean) => void) | undefined;
  if (config.world.capabilities?.includes("rooms")) {
    let refresh = () => {};
    // A visitor is drawn to the others as they chose to arrive: by name,
    // wearing their look, or plain. Going by name means their own client signed
    // a pass for this site (NSWP-10); this world never sees their key. Everyone
    // is the kit's Docent in their look; a scene fits their colours to its own
    // with `figureStyle.palette`.
    // What this world does with the things visitors carry (NSWP-17). Left out of world.json they work here, as
    // in any world that says nothing; `"items": "none"` turns them off, and then nothing carried is drawn here
    // and no model is fetched for the world; `"play"` says they are the game.
    // A bag shows the things in it, each drawn from its own model (NSWP-17, "A bag shows the things themselves"):
    // so a model is fetched for the Bag tab in a world with no items too, and for nothing else there.
    // Where items are drawn, an item's own logic runs too, in its locked box (`item-box.html`, written by the build).
    // Where they arrived: if they join and find themselves inside someone, the kit steps them to the first clear
    // place of the entry point they came by, once, while they are still (NSWP-01, "Places to arrive").
    const arrivalPlaces = entryPlaces(entry, leastEntryPlaces(config.world.capabilities ?? []));
    hooks.entryPlaces = () => arrivalPlaces.map((p) => ({ at: [p.position[0], p.position[2]], ok: canStand(p.position[0], p.position[2]) }));
    const stillMoving = () => {
      if (renderer.xr.isPresenting) {
        const info = input?.info();
        return !!info && (info.aiming.length > 0 || info.narrow > 0.01 || info.slots.some((sl) => Math.hypot(sl.pad.stick[0], sl.pad.stick[1]) > 0.2));
      }
      return dragging || stroll.going || ["KeyW", "KeyS", "KeyA", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].some((k) => keys.has(k));
    };
    // What a held thing keeps clear of on a flat screen: the bar along the foot of the view and, on a touch screen,
    // the thumb buttons (the kit's held-view.ts), as in the kit's own worlds.
    const heldClearOf = (): { x: number; y: number; w: number; h: number }[] => [
      ...hud.bounds().filter((b) => b.y + b.height >= innerHeight - 24).map((b) => ({ x: b.x, y: b.y, w: b.width, h: b.height })),
      ...(itemControls?.thumbs().buttons ?? []).map((b) => ({ x: b.x, y: b.y, w: b.w, h: b.h })),
    ];
    // Paid things others hold or wear (the kit's paid-shown.ts): drawn on someone only beside a proof that checks out,
    // against the selling services' lists of cancelled receipts. Closed while the kit's SELLING_OPEN is false, as all
    // selling is: then none of this is made, presence is handed nothing of it, and every thing is drawn as always.
    const cancelledLists = SELLING_OPEN && itemsRule !== "none" ? createCancelled() : undefined;
    const paidShown = cancelledLists ? createPaidShown({ note: (thing) => items.note(thing), cancelled: cancelledLists }) : undefined;
    // What a thing for sale is to this visitor, and buying it through their own sign-in address (the Bag's, below).
    let selling: Selling | undefined;
    // Stepped clear of somebody as they join: put there in one go, which is no walk through a door on the way.
    const putInOneGo = (fn: () => void) => {
      const put = () => {
        doorWalk.reset();
        fn();
      };
      if (input) input.jump(put);
      else put();
    };
    const presence = createPresence({ ...(paidShown ? { paid: paidShown, ownPaid: (item: string) => selling?.own(item) ?? null, showsBought } : {}), scene, camera, rig, renderer, controllers, floor: () => standingOn, arrival: () => ({ places: arrivalPlaces, canStand, moving: stillMoving, jump: putInOneGo }), seatAt: (x: number, z: number) => placesOf(seats.list).find((p) => Math.hypot(p.at[0] - x, p.at[2] - z) <= SEAT_TAKEN_M + 0.1)?.at[1] ?? null, sounds, ...(itemsRule === "none" ? {} : { items, itemsRule: () => itemsRule, itemLists: () => itemLists, itemScripts: true, theme: () => ({ accent: controls.theme.accent, motion: controls.theme.motion }) }), labelColor: "#f2f3f6", heldClearOf, look: () => arrival.look(), onLookChange: (fn) => arrival.onLook(fn), identity: () => hereAs(), figureStyle: handle.figureStyle, onChange: () => (refresh(), itemControls?.refresh()), onLanded: (l) => { for (const fn of [...landedFns]) fn(l); } });
    presenceNow = presence;
    presence.setTransit(wormhole && !!context);
    // A ctx.heard the scene asked for before presence was: taken up now.
    for (const h of heardLater.splice(0)) if (!h.gone) h.stop = presence.heard(h.name, h.fn);
    // A ctx.hold the scene made before presence was: held now. (Set in a closure, so the compiler can't see it here.)
    const heldLater = holdLater as (() => void) | null;
    holdLater = null;
    heldLater?.();
    playNow = presence.play;
    meNow = () => presence.session?.self.pubkey ?? null;
    let jukeboxHad: { session: NonNullable<typeof presence.session>; channel: JukeboxChannel } | null = null;
    jukeboxNow = () => {
      const session = presence.session;
      if (!session) {
        jukeboxHad = null;
        return null;
      }
      if (jukeboxHad?.session !== session) jukeboxHad = { session, channel: roomJukeboxChannel(session) };
      return jukeboxHad.channel;
    };
    // Someone else going through a door: its water ripples where they went, from the place they last sent, within
    // 1.5 m of its window (the kit's presence, `onGone`). Only while in the room, never for someone blocked or not drawn.
    presence.onGone((_who, at) => {
      if (!at) return;
      for (const w of windowOf.values()) {
        w.geometry.computeBoundingBox();
        const box = w.geometry.boundingBox!;
        const local = w.worldToLocal(at.clone());
        const nearest = w.localToWorld(new THREE.Vector3(THREE.MathUtils.clamp(local.x, box.min.x, box.max.x), THREE.MathUtils.clamp(local.y, box.min.y, box.max.y), 0));
        if (nearest.distanceTo(at) <= 1.5) ripplePortal(w, at);
      }
    });
    // What is in their hand, pressed: on the bar, by the mouse and R at a desk; in a headset by the trigger, and its
    // second press by B or Y on the hand that holds it.
    // For a client that draws the menu: what is in hand, the rule here for what is carried, and who is in the room.
    facts.items = itemsRule;
    facts.holding = () => presence.holding ?? "";
    facts.room = () => {
      const now = travelling();
      return { has: true, joined: now.joined, mic: now.joined ? now.mic : null, count: presence.session ? presence.people().length : 0 };
    };
    // "Swap hands" in the Bag tab at a desk and on a phone, as the kit's own worlds have it: what is held goes into the
    // other hand, drawn on the left of the view. In a headset the free hand's grip on it does the same (presence's own).
    const sightOn = (on: boolean) => {
      // The sight measures the view's own width as it comes up: the closer look ends first.
      if (on && brisk!.on) brisk!.endZoom();
      presence.setSighting(on);
    };
    itemControls = addItemControls(controls, { play: () => presence.play, holdingHand: () => presence.holdingHand, dom: renderer.domElement, sight: sightOn, presenting: () => renderer.xr.isPresenting, swap: { holds: () => presence.holdsAnything, side: () => presence.heldSide, swap: () => presence.swapHands() } });
    hooks.thumbs = () => itemControls?.thumbs() ?? null;
    hooks.play = () => presence.play?.info() ?? null;
    hooks.itemUse = () => presence.play?.use();
    hooks.itemSecond = () => presence.play?.second();
    // Take an item in hand by its coordinate, as Hold in the bag does, for tests (as the kit's worlds have it).
    hooks.hold = (item: string) => presence.setHolding(item);
    hooks.heldOnView = () => presence.heldOnView();
    roomPresence = presence;
    await pauseForStars();
    // Their bag, and the one thing in their hand. A world looks through its visitor's bag; changing it is done at
    // their own client. The one exception: a thing this world offers is put in their bag by their own sign-in
    // address (BitLogin's `bagAdd`, the kit's bag-add.ts), where no client above writes the bag: an account is asked
    // once to let this world, a guest isn't. A visitor nobody signs for has no bag, and no tab, except on the builder's
    // own machine with something being tried (`npm run try-item`): `npm run dev` over http names no signer, and the
    // tried thing is held from the Bag, so the tab is there for it, with nothing in a bag. And someone who followed a
    // link to see one item has the tab for that, whether or not anyone signs for them.
    if (signerNamed() || items.trying().length > 0 || context?.item) {
      const me = () => (signedInHere() ? worldSigner().pubkey : null);
      const adding = worldBagAdd(controls, { presenting: () => renderer.xr.isPresenting, mayAdd: () => !above.has });
      // Things for sale, bought on the visitor's own sign-in address: closed while the kit's SELLING_OPEN is false,
      // and then the Bag shows, holds and wears every thing as it always has.
      selling = cancelledLists ? createSelling({ note: (thing) => items.note(thing), signer: () => (me() ? worldSigner() : null), who: signerWho, me, cancelled: cancelledLists }) : undefined;
      const bagging = addBagControls(controls, {
        bag: createBag({ me, relays: config.relays, publish: worldPublish(), addOne: adding.addOne, mayAdd: adding.mayAdd }),
        items,
        ...(selling ? { selling } : {}),
        me,
        rule: () => itemsRule,
        itemLists: () => itemLists,
        place: () => config.world.title,
        holding: () => presence.holding,
        hold: async (item, tints) => {
          const done = await presence.setHolding(item, tints);
          state.holding = presence.holding || null;
          return done;
        },
        // A colour they chose for the thing in their hand shows on it at once, and the room is told.
        tinted: (item, tints) => void (presence.holding === item && presence.setTints(tints)),
        keyboard: () => panels?.keyboard ?? null,
        presenting: () => renderer.xr.isPresenting,
        // What this world offers, as tiles; added by the visitor's signer where it may.
        // And the one thing they followed a link to see, once it stands.
        offered: () => [...itemsHere.map((e) => offeredCoordinate(e)), ...(cameToSee ? [cameToSee] : [])],
        allowed: adding.allowed,
        ask: adding.ask,
      });
      // On the builder's own machine, an item tried here stands in for one this world offers by the same name (`d`),
      // so the offer can be pressed before the item is signed and published: the press holds the tried one.
      const standIns = new Map<string, string>();
      for (const coordinate of itemsHere.map((e) => offeredCoordinate(e))) {
        const stand = items.trying().find((t) => t.d === coordinate.split(":").slice(2).join(":"));
        if (stand) standIns.set(coordinate, stand.id);
      }
      for (const [coordinate, id] of standIns) console.info(`nswp: on this machine, ${coordinate} is the item tried here (${id.split(":").slice(2).join(":")}) until it is published.`);
      pressOffered = (item) => bagging.press(standIns.get(item) ?? item);
      if (signerNamed()) worldSigner().onChange(() => bagging.refresh());
      // The one item they followed a link to see (`Arrival.item`; NSWP protocol/02-doors.md, "A door to one thing"), near
      // where they arrive: for this visitor alone and this arrival. Standing it buys, signs and holds nothing; a press on
      // it is the press on any thing offered here.
      if (context?.item) {
        const wanted = context.item;
        const metal = createAlloy(layout.room.accent, { ground: layout.room.color, gloss: 0.55 });
        benchAlloys.push(metal);
        void itemInReach({
          item: wanted,
          items,
          takes: (i) => itemsRule !== "none" && itemAllowed({ items: itemsRule, ...itemLists }, i),
          blocked: [...(context.blocked ?? []), ...presence.blocked().map((b) => b.key)],
          at: [entry.position[0], entry.position[2]],
          yaw: entry.yaw,
          floor: entry.position[1],
          // In a headset the eyes see further to a side than a flat screen does.
          ...(renderer.xr.isPresenting ? {} : { halfView: halfViewOf(camera) }),
          canStand,
          canSee: (x, z) => groundAllows(x, z) && !solids.blocks(x, z, { pad: 0 }),
          doors: gates.map((g) => g.group.getWorldPosition(new THREE.Vector3())).map((p) => [p.x, p.z] as const),
          material: metal,
          card: (heading, words) => textSprite([heading, ...linesOf(words, 34)].join("\n"), "#f2f3f6", 1.1),
        }).then((shown) => {
          state.itemInReach = shown.ok ? { item: shown.item.id, at: shown.group.position.toArray() } : { why: shown.why };
          if (!shown.ok) {
            // Often known before the arrival's doors have opened: said once they can see it.
            const tell = () => void (crossing.state === "none" ? controls.say(shown.said) : setTimeout(tell, 250));
            return tell();
          }
          cameToSee = wanted;
          scene.add(shown.group);
          solids.add(shown.footprint);
          controls.means([{ meaning: "take", says: "Take it", things: [shown.thing] }]).on("take", (on, which) => {
            if (on && which === shown.thing) void bagging.press(wanted);
          });
          bagging.refresh();
        });
      }
    }
    // A proof that comes with a receipt, and showing what they bought turned on or off: said to the room again. Closed,
    // there is no proof and nothing paid, and what is said is what was said before.
    selling?.onChange(() => presence.retellPaid());
    onBoughtChange(() => presence.retellPaid());
    // A visitor who was in the room where they came from stays joined here: their own client says so (NSWP-03).
    // What someone has done here goes on their card, where this world keeps score or marks anything.
    const about = scores || achievements ? worldPersonLines({ scores, achievements }) : null;
    about?.onChange(() => refresh());
    ({ refresh, travelling } = addRoomControls(controls, presence, { about, onState: (s) => (state.room = s), arrived: context, panels, sounds, presenting: () => renderer.xr.isPresenting, ...(config.sharedMusic === false ? { sharedMusic: false } : {}) }));
    // What the people this visitor follows thought of where each door leads, on the door's sign (NSWP-13). Their
    // own rating always counts; the people they follow do where they have let this world see who that is. Asked of
    // relays by world, never by person; for a guest nothing is asked or shown. Only for a door whose address
    // `npm run doors` has noted: without it, a rating the place asked for itself couldn't be told from the rest.
    const rated: { gate: PortalGate; world: string; url: string }[] = [];
    for (const gate of gates) {
      try {
        const to = gate.destination.naddr ? decodeNaddr(gate.destination.naddr) : null;
        const world = to && to.kind === WORLD_KIND ? `${WORLD_KIND}:${to.pubkey}:${to.identifier}` : "";
        const url = site.places?.[world];
        if (world && url) rated.push({ gate, world, url });
      } catch {
        /* not an address this page can read */
      }
    }
    if (rated.length && signerNamed()) {
      const signedIn = () => worldSigner().state === "unlocked";
      const doorRatings = createDoorRatings({
        doors: rated.map((r) => ({ world: r.world, url: r.url })),
        me: () => (signedIn() ? worldSigner().pubkey : null),
        counted: () => (signedIn() && worldSigner().more.includes("follows") ? worldPeople().follows() : null),
        relays: config.relays,
      });
      const paint = () => {
        for (const r of rated) r.gate.setRating(doorRatings.mark(r.world));
        state.rated = Object.fromEntries(rated.map((r) => [r.world, doorRatings.mark(r.world)]));
      };
      const look = () => {
        if (signedIn() && worldSigner().more.includes("follows") && worldPeople().follows() === null) void worldPeople().load();
        void doorRatings.load();
      };
      doorRatings.onChange(paint);
      worldPeople().onChange(paint);
      worldSigner().onChange(look);
      look();
    }
    // Shut in the crossing's room, nobody else is in it with the visitor, wherever they happen to be standing.
    presenceUpdate = (dt) => {
      presence.setHidden(crossing.state !== "none");
      presence.update(dt);
    };
    // How loud other people are is the visitor's to set, with the rest of their volumes.
    sounds.onChange((levels) => presence.setVolume(levels.off ? 0 : levels.voices));
    hooks.roomInfo = () => presence.info();
    selfLook = () => presence.selfLook();
    sayRecording = (on) => presence.setRecording(on);
  }

  // ------------------------------------------------------------- the camera
  // Pictures, selfies and short clips, saved to the visitor's own device.
  // While a clip is recorded, the others in the room are shown that it is.
  hooks.camera = addCameraControls(controls, {
    renderer,
    scene,
    camera,
    ...(selfLook ? { look: selfLook } : {}),
    ...(sayRecording ? { recording: sayRecording } : {}),
    hide: () => [xrConsole.group, reticle, ...(monitor.panel ? [monitor.panel] : []), ...(handle.hideFromPreview ?? [])],
    name: config.world.title,
  });

  // ------------------------------------------------------------- preview
  // A 360° picture from the main entrance, for doors that lead here (spec §5.8).
  // Without the main door: it is the visitor's client's, and the same in every world.
  hooks.capturePreview = async (width = 2048) => {
    const main = config.entryPoints["main-entrance"] ?? entry;
    const blob = await capturePanorama(renderer, scene, new THREE.Vector3(main.position[0], main.position[1] + 1.6, main.position[2]), { width, hide: [...(mainDoorGate ? [mainDoorGate.group] : []), ...(monitor.panel ? [monitor.panel] : []), ...(handle.hideFromPreview ?? []), ...doorWindows] });
    const bytes = new Uint8Array(await blob.arrayBuffer());
    let binary = "";
    for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    return { base64: btoa(binary), width, height: width / 2, bytes: bytes.length };
  };

  // ------------------------------------------------------------- VR
  // Someone who came through an Airlock starts in the chamber, and its doors open when the world is ready. If they
  // left a headset session to get here, the one thing asked of them is whether to go back into one.
  // The same is offered to someone whose headset session a refresh ended, and to an owner who came from their home
  // in a headset to work here.
  stands();
  const backToHeadset = !!context?.immersive || !!stood?.headset || !!brought?.immersive;
  let offered = backToHeadset;
  if (context) {
    camera.updateMatrixWorld(true);
    crossing.arrive({
      title: config.world.title, address: location.host, ready: opened, hold: () => offered,
      onPrepared: () => {
        const { x, y, z } = camera.getWorldPosition(new THREE.Vector3());
        if (![x, y, z].every(Number.isFinite) || !walkable(x, z) || solids.blocks(x, z))
          throw new Error("The arrival point is obstructed");
        sounds.play("arrive");
      },
    });
  }
  state.vrSupported = await addViewControls(controls, {
    monitor,
    renderer,
    rig,
    camera,
    hud,
    onState: (s) => (state.xr = s),
    ...(backToHeadset ? { arrived: { title: config.world.title } } : {}),
    onOffer: (showing) => (offered = showing),
    ...(config.comments === false ? { comments: false as const } : {}),
    // Who they are and how they look are their own client's to keep. They leave by the crossing's room, as through
    // any door, and come back the same way: in the room they were in, moving as they were.
    leaving: async (to) => {
      state.leaving = true;
      stopWalking();
      sounds.play("cross");
      await crossing.leave(to);
      if (!wormhole) document.body.classList.add("leaving");
      // Still here after all (Stop, or a page that never came): let them go on, as at a door.
      return { ...travelling(), moving: movingNow(), ...watch() };
    },
  });
  if (!state.vrSupported) offered = false;

  const fitWindow = () => {
    // In a headset three.js leaves the page's canvas alone, and gives it the size of before as they leave.
    if (renderer.xr.isPresenting) return;
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
  };
  addEventListener("resize", fitWindow);
  renderer.xr.addEventListener("sessionend", fitWindow);
  // A page nobody sees may not be told of its new size until it is seen.
  document.addEventListener("visibilitychange", () => {
    const now = renderer.getSize(new THREE.Vector2());
    if (!document.hidden && (now.x !== innerWidth || now.y !== innerHeight)) fitWindow();
  });

  // ------------------------------------------------------------- each frame
  const startedAt = performance.now();
  let last = 0;
  let wasBusy = false;
  const movedFrom = rig.position.clone();
  let hoverKept: [number, number] | null = null;
  let hoverTick = 0;
  /** The thing a scene named that the pointer was last found on (looked for every third frame), and the count. */
  let thingKept: ReturnType<typeof meantAt> = null;
  let thingTick = 0;
  // A jump, the same however they are moving: Space, the Jump control where there is no keyboard, A or X in a headset.
  const floorY = rig.position.y;
  standingOn = floorY;
  const jump = addJump(controls, { presenting: () => renderer.xr.isPresenting, sounds, hud, busy: () => !!panels?.keyboard.open, brisk: () => (brisk!.on ? brisk : null) });
  hooks.jump = jump;
  // Each step of a frame runs under a guard (the kit's `createFrameGuard`, as the kit's own worlds do): a step that
  // throws is said once in the console and left out of that frame, and every other step goes on, drawing last. A
  // throw in your scene's `update`, or in any step here, every frame, is then not a world that stops drawing and
  // can't be left: in a headset the worst thing a world could do to someone wearing it. The visitor is told once a
  // visit, in the kit's own words.
  let toldStopped = false;
  const guard = createFrameGuard("world frame", (words, error) => {
    console.error(words, error);
    if (toldStopped) return;
    toldStopped = true;
    try {
      controls.say(WORLD_PART_STOPPED);
    } catch {
      // Nothing more to say it with.
    }
  });
  let worldUpdateBroken = false;
  hooks.breakWorldUpdate = (on) => void (worldUpdateBroken = on);
  let drawn = 0;
  hooks.framesDrawn = () => drawn;
  /**
   * How the visitor plays now, told to the controls each frame (`controls.moving()`, `onMoving`): a scene lays itself
   * out by it, and the kit hears a meaning's keys from that way's column of the table. As the kit's own worlds do.
   */
  const playingAs = (): ControlsMoving => (renderer.xr.isPresenting ? "headset" : currentForm() === "touch" ? "touch" : fps?.enabled ? "intense" : "casual");
  // Every program the world's first frame draws, made before that frame rather than inside it (the kit's `warmPrograms`,
  // from the release after 0.160.2): where the browser compiles on its own threads the page keeps running meanwhile. On
  // BitPortal's Cyberspace arrival the first frame spent 260 to 420 ms compiling (Performance, 2026-12-15). Read through
  // the kit's namespace, so a kit without it builds and runs as before.
  partsThere();
  await warmPrograms(renderer, scene, camera);
  state.warmed = warmedInPieces();
  crossing.warm(renderer);
  // The headset itself puts them somewhere else in one go: VR begins or ends, or its wearer recenters it. That is no step
  // through a door. three.js puts the camera there only as that frame is drawn, so the doors see it one frame after the event.
  const recentered = () => renderer.xr.getReferenceSpace()?.addEventListener("reset", () => { putByHeadset = 2; });
  if (renderer.xr.isPresenting) recentered();
  renderer.xr.addEventListener("sessionstart", () => { putByHeadset = 2; recentered(); });
  renderer.xr.addEventListener("sessionend", () => { putByHeadset = 2; });
  window.addEventListener("pageshow", (event) => {
    if (!event.persisted) return;
    letGo(null);
    doorWalk.reset();
  });
  const drawWorld = () => {
    renderer.render(scene, camera);
    drawn++;
  };
  renderer.setAnimationLoop(() => {
    frameAt = performance.now();
    const t = (frameAt - startedAt) / 1000;
    const dt = Math.min(t - last, 0.1);
    last = t;
    for (const alloy of benchAlloys) alloy.tick(t);
    for (const w of glowWalls) w.update(dt);
    guard("how they play", () => controls.setMoving(playingAs()));
    guard("walking", () => {
      // Steps are made from how far the visitor was moved, not from how their head sways, and not while they are in the air.
      if (state.ready && !jump.airborne && !brisk!.body.airborne) sounds.moved(Math.hypot(rig.position.x - movedFrom.x, rig.position.z - movedFrom.z));
      movedFrom.copy(rig.position);
      // Seated at a desk or on a phone, the eye goes down as a crouch's does, eased the same; in a headset their own
      // body does it.
      const seatedLow = !!sitting.place && !renderer.xr.isPresenting;
      seatDrop = seatedLow ? Math.min(SEATED_DROP, seatDrop + (SEATED_DROP * dt) / CROUCH_EASE_S) : Math.max(0, seatDrop - (SEATED_DROP * dt) / CROUCH_EASE_S);
      // Crouched there, the eye goes down the same way, while this world means crouch and it is held.
      // Moving the brisk way (`feel`), the jump and the crouch are its own.
      const raised = brisk!.update(dt);
      if (raised === null) rig.position.y = floorY + jump.update(dt) - crouch.update(dt, !renderer.xr.isPresenting) - seatDrop - brisk!.stoop;
      else {
        jump.land();
        crouch.update(dt, false);
        rig.position.y = floorY + raised - seatDrop;
      }
    });
    guard("talks", () => {
      for (const talk of talks) talk.update(dt);
    });
    guard("seats", () => {
      // Walking to a seat: each leg of the way in turn, then seated. Given up where a leg was stopped short of its end
      // (a wall, a crowd), and put aside by a walk of their own.
      const g = sitting.going;
      if (g && !stroll.going) {
        const [x, z] = headXZ();
        if (g.aim && Math.hypot(g.aim[0] - x, g.aim[1] - z) > 0.6) {
          sitting.going = null;
          controls.say("Couldn't get to the seat.");
        } else {
          const next = g.route.shift();
          if (next) {
            g.aim = next;
            stroll.to(next[0], next[1]);
          } else {
            sitting.going = null;
            sitOn(g.place);
          }
        }
      }
      if (sitting.place && renderer.xr.isPresenting) {
        // In a headset: a stick pushed stands them; walking off it in their own room is standing up, with no fade.
        const pushed = input?.info().slots.some((sl) => Math.hypot(sl.pad.stick[0], sl.pad.stick[1]) > 0.5);
        const [x, z] = headXZ();
        if (pushed) sitting.standUp();
        else if (Math.hypot(sitting.place.at[0] - x, sitting.place.at[2] - z) > 0.5) leftSeat();
      }
      // Moving the intense way, the keys walk through its own code: a sitter is stood up first.
      if (sitting.place && fps?.enabled && walksIntense()) sitting.standUp();
      // Its row comes and goes as a free seat is near.
      const shows = !sitting.place && !!nearFree();
      if (shows !== seatRowShows) {
        seatRowShows = shows;
        seatRows();
      }
    });
    // Set by the steps below (as casts, so the checker doesn't take them for null after a step that set them).
    let aimed = null as PortalGate | null;
    let tile = null as { gate: PortalGate; offer: Offer } | null;
    let thingAimed = null as ReturnType<typeof meantAt>;
    reticle.visible = false;
    // Hands, getting about and the menu button (the headset's input guards its own parts too).
    guard("hands and the menu button", () => input!.update(dt));
    guard("panels", () => {
      panels!.update(t, dt);
      // A field of the menu's own is written in on the menu, with the keys under it. A keyboard for anything else and the
      // library's board come up where the console is: it steps aside for them.
      const busy = (panels!.keyboard.open && !panels!.keyboard.inMenu) || panels!.library.showing;
      if (busy && !wasBusy) xrConsole.setOpen(false);
      wasBusy = busy;
      words.tend();
    });
    guard("the crossing", () => crossing.update(t, dt));
    let panelAimed = null as string | null;
    let hover = null as [number, number] | null;
    let going = null as readonly (readonly [number, number])[] | null;
    if (renderer.xr.isPresenting) {
      guard("looking", () => dragLook.update(dt, { walking: false, active: false }));
      const moved = Math.hypot(rig.position.x - rigWas.x, rig.position.z - rigWas.z);
      rigWas.copy(rig.position);
      // A jump isn't moving: over in one frame.
      if (dt > 0 && moved < 0.5) rigSpeed += (moved / dt - rigSpeed) * Math.min(1, dt * 12);
      const menuUp = xrConsole.open || !!panels?.keyboard.open || !!panels?.library.showing;
      lookTick++;
      const at = new THREE.Vector3();
      const toward = new THREE.Vector3();
      const poses = controllers.map((c) =>
        c.visible ? { at: c.getWorldPosition(at).toArray() as [number, number, number], toward: c.getWorldDirection(toward).toArray() as [number, number, number] } : null,
      );
      // Both hands may point: the lead hand's target is lit, and the other's where the lead is on nothing to press. One
      // thing lit, never two, and always what a press of that hand would press (NSWP docs/backlog/two-hands-one-aim.md).
      const order = leadHand.order(poses, t);
      let seen = null as MenuSeen | null;
      // What each hand asked is on of the world's. Both may be asked: only what the hand that has it is on is lit.
      const onWorld: { gate: PortalGate | null; tile: typeof tile; spot: { x: number; z: number } | null }[] = [];
      guard("pointing at the menu", () => {
        seen = menus.update(dt, camera, order.map((hand) => ({ hand, side: handSide[hand]!, down: triggerDown[hand]! })), {
          ray: (hand) => (rayFrom(controllers[hand]!), raycaster),
          // On nothing of the kit's: a door, the floor, a thing with a meaning, a person.
          world: (hand) => {
            let found = null as { hit?: RayHit | null; what: string } | null;
            let doorMet = undefined as ReturnType<typeof doorHit>;
            guard("pointing at doors and the floor", () => {
              // Cast once for each hand: near enough to choose, and for the pointer whatever the distance.
              const met = aimAnyFrom(controllers[hand]!);
              if (met) keepHit(metDoor);
              doorMet = doorHit(met);
              const gate = met && doorLit(gateFar(met)) ? met : null;
              const offer = offerAt();
              const spot = gate ? null : floorUnder();
              onWorld[hand] = { gate, tile: offer, spot: spot && { x: spot.x, z: spot.z } };
              // With a menu up, a hand on the floor behind it is on nothing.
              if (offer || gate || (spot && !menuUp)) found = { what: gate ? "door" : offer ? "offer" : "floor" };
            });
            guard("what is pointed at by a hand", () => {
              if (crossing.state !== "none") return;
              rayFrom(controllers[hand]!);
              const thing = menuUp ? null : thingFor(hand);
              const person = menuUp ? null : personFor(hand);
              if (!thing && !person && !doorMet) return;
              const press = pressOf("trigger", triggerHit(hand, false, thing?.on ?? null, !!person, doorMet));
              const does = press.does;
              const hit = does === "mean" ? thing?.hit : does === "door" ? metDoor : does === "person" ? person?.hit : null;
              // A hand by something it could take has the ring there, and not the line and dot as well.
              if (hit && !input?.marking(hand) && pointsTo({ press, menuOpen: menuUp, speed: rigSpeed })) found = { hit, what: does };
            });
            return found;
          },
          shows: (hand) => crossing.state === "none" && !input?.marking(hand),
        });
      });
      const on = seen?.on ?? null;
      const its = on || seen?.hand == null ? undefined : onWorld[seen.hand];
      if (its) {
        aimed = its.gate;
        tile = its.tile;
        if (its.spot) {
          reticle.position.set(its.spot.x, 0.02, its.spot.z);
          reticle.visible = VISITOR_DEFAULTS.handPointers;
          // Dim while the last step is still being paid for: a press now would do nothing.
          (reticle.material as THREE.MeshBasicMaterial).opacity = pace.ready ? 0.8 : 0.22;
        }
      }
      panelAimed = on?.of === "panel" ? on.id : null;
      // For a trial: the hand whose target is lit, what it is, and what the line and dot say of it.
      state.aimLit = {
        hand: seen?.hand ?? null,
        lead: leadHand.lead,
        menu: on?.of === "menu" ? on.id : null,
        panel: panelAimed,
        points: !seen?.says || seen.says === "near" ? null : on ? "panel" : seen.what,
        says: seen?.says ?? null,
      };
    } else {
      menus.hide();
      guard("walking and looking", () => {
        // Game controls have the visitor's movement when they are on, and aim from the middle of the view.
        if (fps!.update(dt)) {
          pointer.set(0, 0);
          dragLook.update(dt, { walking: false, active: false });
          // "Sit" pressed on the bar this way of moving: they are walked to the seat, the mouse still looking round.
          // Their own keys put it aside, as they do the casual way.
          if (sitting.going) {
            if (walksIntense()) {
              sitting.going = null;
              stroll.stop();
            } else stroll.update(dt);
          }
        } else {
          walk(dt);
          stroll.update(dt);
          // Walking, by a tap or by the keys, brings the view back level.
          const keyed = ["KeyW", "KeyS", "KeyA", "KeyD", "ArrowUp", "ArrowDown"].some((k) => keys.has(k));
          dragLook.update(dt, { walking: stroll.going || keyed, active: true });
          // They face the way they walk, so the next press ahead is a press where they are looking. Not while they
          // are turning the view themselves.
          if (stroll.going && !dragging) rig.rotation.y = stroll.face(rig.rotation.y, dt);
        }
      });
      guard("pointing", () => {
        raycaster.setFromCamera(pointer, camera);
        panelAimed = panels!.pick(raycaster);
        aimed = panelAimed ? null : gateFor(raycaster.intersectObjects(targets(), false)[0]?.object);
        tile = panelAimed || aimed ? null : (offerAt() ?? tappedTile);
        // A thing the scene named, under a pointer that hovers: its words beside the controls. Looked for every third
        // frame, as the floor's ring is: a big world may name hundreds of things.
        if (fps!.enabled || panelAimed || aimed || tile || currentForm() === "touch") thingKept = null;
        else if (thingTick++ % 3 === 0) thingKept = meantAt();
        thingAimed = thingKept;
        // The line of a conversation under a mouse is marked, as a hand's is in a headset.
        if (!fps!.enabled && !panelAimed && currentForm() !== "touch") for (const talk of openTalks()) talk.aim(talk.pick(raycaster));
        // Moving the intense way, the pointer's picture is the kit's to hide: the middle of the view is what points.
        if (!fps!.enabled) renderer.domElement.style.cursor = aimed || panelAimed || thingAimed ? "pointer" : "grab";
        // The casual way, with a pointer that hovers: a ring on the floor where a press would take them. With a finger
        // there is nothing to hover with, so only where they are going is marked.
        const mayHover = !fps!.enabled && !dragging && !panelAimed && !aimed && !thingAimed && Math.abs(pointer.x) <= 1 && Math.abs(pointer.y) <= 1 && currentForm() !== "touch";
        if (!mayHover) hoverKept = null;
        else if (hoverTick++ % 3 === 0) {
          // Looked for every third frame: finding what is in the way means looking at everything in the place.
          const spot = floorUnder();
          // Where a press would lead: from their feet standing, from the end of the path they are walking.
          const led = spot ? stroll.reach(floorHit.x, floorHit.z) : null;
          hoverKept = led && floorIsClear() && canStand(led[0], led[1]) ? led : null;
        }
        hover = hoverKept;
        going = fps!.enabled ? null : stroll.path;
      });
    }
    guard("marks and doorways", () => {
      camera.getWorldPosition(headAt);
      marks.update({ hover, from: [headAt.x, headAt.z], path: going, t });
      // Walking into a doorway goes through it, on foot or in a headset, with nothing brought up first. Not while the
      // kit walks them to a seat: that walk is the kit's, never a choice of a door (NSWP 1813, the Grove's bench).
      const through = !wormhole && state.ready && !sitting.going ? walkedInto() : null;
      if (through) void go(through, "walked");
      // A doorway walked into that hasn't taken them: let go of once they walk away from it.
      if (waitingOn && (!wormhole || unanswered) && state.left === "walked" && Math.abs(fromDoorway(waitingOn, headAt)) >= DOOR_STAYED.back) letGo(null);
      panels!.aim(panelAimed);
      for (const g of gates) g.aimed = g === aimed ? 1 : 0;
      for (const g of ownGates) g.update(t, dt);
      // Each hall steps its own doorways, by where the visitor is.
      if (halls.length) {
        camera.getWorldPosition(headAt);
        for (const h of halls) h.hall.update(dt, headAt);
      }
    });
    guard("the touch pad", () => {
      // Up on a touch screen while this world's pad is taken, out of a headset and with the menu put away.
      const meant = padMeanings(controls).meant();
      const does = playNow?.does ?? null;
      const want = controls.pad && currentForm() === "touch" && !renderer.xr.isPresenting && !hud.open;
      const buttons = want ? { fire: does?.use || (meant.includes("fire") ? "Fire" : ""), reload: does?.second || (meant.includes("reload") ? "Reload" : ""), crouch: meant.includes("crouch") ? "Crouch" : "" } : null;
      const showing = buttons ? `${buttons.fire}|${buttons.reload}|${buttons.crouch}|${controls.theme.accent}` : "";
      if (showing !== padShown) {
        padShown = showing;
        touchPad.show(buttons, controls.theme);
      }
    });
    guard("a meaning walked to", () => {
      // A step that looks for its way over more than one frame. Out of the headset, seated or leaving since, it isn't made.
      if (landing && renderer.xr.isPresenting && !sitting.place && !state.leaving) landing();
      else landing = null;
      // Clicked on out of reach, walked to: meant once they have stopped there, and put aside if they didn't get there.
      if (!meaningAfterWalk || stroll.going) return;
      const m = meaningAfterWalk;
      meaningAfterWalk = null;
      if (farFromThing(m.thing) <= MEAN_REACH + 0.25) controls.meanOn(m.meaning, m.thing);
    });
    guard("the menu", () => {
      xrConsole.update(dt, camera, renderer.xr.isPresenting);
      slider.update();
      if (panels!.keyboard.open && !panels!.keyboard.inMenu) xrConsole.group.visible = false;
    });
    guard("what is pointed at", () => {
      // Say what is being pointed at, in the words on its sign.
      const sign = aimed ? String(aimed.group.userData.label ?? "A doorway") : "";
      // A tile pointed at says what it means: in the card on a flat screen, and in front of its door in a headset.
      for (const g of gates) g.offers.point(tile && tile.gate === g ? tile.offer : null, renderer.xr.isPresenting);
      if (tile) controls.setTarget(`${tile.offer.name}: ${hallOf.get(tile.gate)?.doorOf(tile.gate)?.label ?? String(tile.gate.group.userData.label ?? "A doorway")}`, [tile.offer.words]);
      // A thing the scene named a meaning of: its words ("Take the ball"), or the meaning's own.
      else if (thingAimed) controls.setTarget(thingAimed.says ?? meaningWord(thingAimed.meaning), []);
      else {
        // A hall's doorway: as its sign says it, with why it is here.
        const hallDoor = aimed ? hallOf.get(aimed)?.doorOf(aimed) : null;
        const said = hallDoor?.label ?? sign;
        controls.setTarget(aimed ? `${said}${aimed.destination.url ? `, at ${hostOf(aimed.destination.url)}` : ""}` : "", hallDoor?.why ? [hallDoor.why] : []);
      }
    });
    guard("people", () => presenceUpdate(dt));
    guard("the world's own update", () => {
      if (worldUpdateBroken) throw new Error("a trial's world update, thrown every frame");
      handle.update?.(t, dt);
    });
    if (wormhole) guard("door plane", () => {
      const allowed = !!state.ready && !state.leaving && !sitting.going && !sitting.place && crossing.state === "none";
      if (putByHeadset) { putByHeadset--; doorWalk.reset(); }
      const { decision, index, active, surfaces } = doorWalk.update(gates, camera, renderer, rig, dt, allowed);
      if (active >= 0) gates[active]!.aimed = Math.max(gates[active]!.aimed, decision.mix);
      crossing.preview(allowed ? decision : { cover: false }, surfaces[active]);
      if (index >= 0) void go(gates[index]!, "walked", decision.commit);
      presenceNow?.setTransit(crossing.frameMode() === "cover");
      presenceNow?.maskDoors(surfaces);
    });
    guard("drawing", () => crossing.renderFrame(renderer, drawWorld));
  });
  state.portalCount = gates.length;
  // Out of a door, if they came through one. A browser may hold this back until their first touch.
  if (context && !wormhole) sounds.play("arrive");
  inputReady = true;
  state.ready = true;
  worldOpened();
}


/**
 * A portal placed by a world's coordinate knows the world's key, not its name
 * or address. Ask the relays for its announcement and write both on the sign.
 * If nothing comes back, the portal still works: the Airlock looks it up.
 */
async function namePortals(gates: PortalGate[], relays: string[], state: Record<string, unknown>): Promise<void> {
  const wanted = new Map<string, PortalGate[]>();
  for (const gate of gates) {
    if (!gate.destination.naddr || gate.destination.url) continue;
    try {
      const p = decodeNaddr(gate.destination.naddr);
      if (p.kind !== WORLD_KIND) continue;
      const key = `${p.pubkey}:${p.identifier}`;
      wanted.set(key, [...(wanted.get(key) ?? []), gate]);
    } catch {
      /* not an address this page can read; the Airlock will say so */
    }
  }
  if (wanted.size === 0) return;
  const keys = [...wanted.keys()].map((k) => k.split(":"));
  try {
    const found = await queryRelays(relays, { kinds: [WORLD_KIND], authors: [...new Set(keys.map((k) => k[0]!))], "#d": [...new Set(keys.map((k) => k.slice(1).join(":")))] });
    const newest = new Map<string, { at: number; title: string; url: string }>();
    for (const event of found.events) {
      if (!verifyEvent(event)) continue;
      const world = parseWorldEvent(event);
      if (!world.ok) continue;
      const key = `${event.pubkey}:${world.value.d}`;
      if (wanted.has(key) && (newest.get(key)?.at ?? -1) < event.created_at) newest.set(key, { at: event.created_at, title: world.value.title, url: world.value.url });
    }
    for (const [key, world] of newest) {
      for (const gate of wanted.get(key)!) {
        gate.destination.url = world.url;
        gate.setLabel(world.title);
        gate.group.userData.label = world.title;
      }
    }
    state.portalsNamed = newest.size;
  } catch {
    /* relays unreachable: the signs keep their short names */
  }
}

/** A meaning as a word to show where a scene gave none: "Take", "Let go". */
const meaningWord = (meaning: string): string => {
  const w = meaning.replace("-", " ");
  return w[0]!.toUpperCase() + w.slice(1);
};

/**
 * The descriptions `npm run try-item` put in try/items.json, each file named on this page's own host (the kit fetches
 * it from this page, at its path). None where there is no such file: anywhere `npm run dev` isn't serving one.
 */
async function triedHere(): Promise<ItemInput[]> {
  try {
    const res = await fetch("/try/items.json", { cache: "no-store", credentials: "omit", signal: AbortSignal.timeout(3000) });
    if (!res.ok) return [];
    const words = (await res.json()) as unknown;
    if (!Array.isArray(words)) return [];
    const here = (v: unknown): void => {
      if (Array.isArray(v)) return v.forEach(here);
      if (!v || typeof v !== "object") return;
      const o = v as Record<string, unknown>;
      if (typeof o.url === "string") {
        try {
          const u = new URL(o.url);
          if (u.pathname.startsWith("/try/")) (u.hostname = location.hostname), (u.port = ""), (o.url = u.href);
        } catch {
          /* the kit says why it isn't an item */
        }
      }
      Object.values(o).forEach(here);
    };
    here(words);
    return words as ItemInput[];
  } catch {
    return [];
  }
}
