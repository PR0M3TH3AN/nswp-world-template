# The kit's rules

The kit's rules. Every `npm run update` replaces this file. Where it and `AGENTS.md` differ, this file wins.

Read this whole before you change anything, then `AGENTS.md`, which holds this world's own notes. Don't write in this
file: an update would take it away. Put what is this world's own in `AGENTS.md`.

This folder is one person's world on the spatial web: a static WebXR site built
with Three.js, following the Nostr Spatial Web Protocol (NSWP). The owner wants
help changing what the world is. Your job is to build what they ask for inside
the scene, and to leave the protocol's plumbing working.

## Where the protocol is written down

The plumbing here implements the Nostr Spatial Web Protocol. Its formats are
defined in short documents, one for each format, each with a schema and test vectors:
<https://github.com/PR0M3TH3AN/Nostr-Spatial-Web-Protocol--NSWP-/tree/main/protocol>. Start with the index (`README.md` there). Read
`09-what-a-world-owes.md` before changing anything under `src/plumbing/`, and
the document for a format before touching code that reads or writes it. This
folder's rules below are those documents applied to this world; where the two
disagree, the documents are right and this file has a bug.

## Where things are

| Path | Whose it is | What you may do |
|---|---|---|
| `src/scene.ts`, `src/scenes/` | The owner's scene | Change freely. This is where almost all work belongs |
| `home.json` | The owner's home layout | Change freely. Often the whole task |
| `pictures/` | The owner's pictures for frames | Add files the owner gives you. A frame names one by its file name |
| `world.json` | Facts about the world | Change what the owner asks, and keep it true. `url` and `d` are the world's identity: see below |
| `src/index.html` | The page the scene is drawn in | Keep `#stage`. The controls aren't here: they come from the controls kit |
| `src/plumbing/` | The protocol's plumbing | Avoid. Change only if the task can't be done otherwise, and say that you did |
| `scripts/` | Build and publishing commands | Avoid |
| `vendor/` | The vendored NSWP library | Never edit. `npm run check` fails if it changes |
| `vendor/guide/` | The guide for whoever owns this world: scene, items, hosting, being found | Read the page you need. Never edit: an update replaces it |
| `signed/`, `previews/` | Generated, and public | Never edit by hand. `npm run sign` and `npm run preview` write them |
| `doors/` | The pictures the doors show. Generated, and public | Never edit by hand. `npm run doors` fetches them |
| `dist/` | Build output | Never edit |
| `try/` | Items being tried on this machine. Generated, and never committed | Never edit by hand, and never copy into `dist/`. `npm run try-item` writes it |

## Rules that must survive any change

1. **Every way out is a portal.** Anything that takes a visitor to another site
   goes through `ctx.addPortal()`, a portal handed to `ctx.usePortals()` or a
   hall of doors handed to `ctx.useHall()`. Do
   not write `location.href = …`, `location.assign()`, `window.open()` or a
   link to another site. A portal sends the visitor through their own Airlock,
   which shows the real address and waits for them to agree. That page is the
   visitor's only protection against a misleading portal.
2. **Never ask for credentials.** No password fields, no key or `nsec` entry, no
   `window.nostr`, no sign-in of any kind. A world doesn't need them, and a
   credential prompt inside a 3D scene can't be told apart from phishing.
   A visitor who signs in here, from the row under You in the menu, gets a
   **pass** from their own signer (NSWP-10), and the plumbing already hands
   it to the room, where others see their name. If the scene wants the name, `hereAs()`
   from `nswp-sdk/three` gives `{ pubkey, name }` while their own signer says
   so, or `undefined` for a guest: the same one gate the room asks. Show it; gate nothing on it; never store the pass or send it
   anywhere. It is proof that this person came here, and it isn't the world's
   to keep. In every mode the kit's You tab offers "Sign in with your phone"
   (their own account takes the guest's place), "Other ways to sign in", and
   for a guest "Keep this guest as your account" (the same key). Draw none of
   them yourself.
3. **No code from other sites.** No `<script src="https://…">`, no importing
   from a URL. Add a dependency with `npm install` so it is bundled. The
   arrival context must never be readable by foreign code.
4. **The page starts through the plumbing.** `src/main.ts` calls `startWorld()`
   first. That call reads how the visitor arrived and removes it from the
   address at once.
5. **A portal's sign always shows the address.** Don't hide or replace the
   second line of a portal's sign.

6. **The owner's terminal is the owner's, and is not the scene's.** When the
   owner of this world arrives from their home having chosen to bring their
   terminals, the plumbing can open a terminal on their own computer in a
   panel (`nswp-sdk/terminal`, the NSWP repository's `browser/bridge.md`).
   What makes that possible is in the page for that tab. Never read it,
   store it, send it anywhere, or use it from the scene: nothing in
   `src/scene.ts` or `src/scenes/` needs it, and code that touched it could
   run commands on the owner's computer. Never type into a terminal from the
   scene. If you are an assistant running in that very terminal, the same
   applies to you. It is never offered to a visitor, and no visitor can make
   it appear.
7. **A refresh is not an arrival.** The plumbing puts whoever was here back
   where they stood. Don't send them to the entrance in the scene's own code
   when the page loads.
8. **A home keeps the way to its owner's doors.** `world.json` says this
   world can be someone's home (`"home"` among its `capabilities`). That is a
   promise: wherever the way home is offered, **Your doors** is offered too,
   because at home the way home leads nowhere new. The plumbing keeps the
   promise. Don't hide or remove **Your doors**; if the owner doesn't want
   this world to be a home, take `"home"` out of `capabilities` instead.
9. **A door shows only a picture this site ships.** What is seen through a
   doorway comes from `doors/`, fetched once by `npm run doors` on the
   owner's computer and checked against the hash the other world announced.
   Don't load a door's picture from the world it leads to, or from anywhere
   else, while a visitor is here: that tells another site who is standing
   near its door before they have chosen to go.
10. **Visitors always get the latest.** The build tells the host to send the
    page and scripts with `Cache-Control: no-cache`, and the menu offers the
    latest to a page that was open across an update. Don't lengthen what a
    browser may keep, don't add a service worker that serves old copies, and
    never clear a visitor's storage to make an update take.

## When the owner asks for something the rules forbid

Say no to that part, say why in a sentence, and offer what does work. Then do
the rest of the request. These come up often:

| They ask for | Say | Offer instead |
|---|---|---|
| A portal that skips the Airlock page | That page shows visitors the real address before they leave. Without it a portal can lie about where it goes | Keep the portal, or remove it |
| A box where visitors type a Nostr key or a password | Nothing in a 3D scene can prove it is safe to type a key into, so it reads as phishing | Keep scores or settings on the visitor's device with `localStorage`, with no account |
| A script loaded from another site | Foreign code could read how each visitor arrived | `npm install` the library so it is bundled, if it has a package |
| A link or button that opens another site | Same as the first row | A portal |

## The world's identity: `url` and `d`

`url` is where the world lives and `d` is its short name. Together with the
owner's key they are how other places refer to this world.

- **Before the world is signed** (`signed/` doesn't exist): set both when the
  owner names the world or gives its address. `d` is lower-case words joined
  by hyphens. Tell the owner what you chose.
- **After it is signed:** changing either makes a different world, and every
  portal and saved place that pointed at the old one stops finding it. Change
  them only when the owner asks for exactly that.
- **`url` is a whole site of the owner's own,** chosen with its host before
  anything is signed (a free subdomain will do): never a path under a shared
  address, where the world can't be verified, and never a made-up name
  (`.example`, `.test`), which `npm run check` says can't be put online. Until
  the owner has one, leave the placeholder.
- **A new `url` costs every item made here too.** Their files are named at the
  address, so each is made again with the same model and the new `--host`, and
  signed again; the picture is taken again and the world signed again.
  `npm run check` fails on an item whose file is kept in `items/` and named at
  an address that isn't this world's.
- **After `npm run update`,** do what its last lines say, in that order:
  `npm install` where the tools changed, `npm run check`, look at the world,
  then commit what it changed with the command it gives (its changes are
  staged and not committed). Read any rules it names as new or changed in
  this file before going on.
- **A change of this world's own to a file the template owns** (in
  `scripts/`, `src/plumbing/` or `vendor/`): give that file a comment line
  starting `// world:` that says what the change is for. `npm run update`
  then keeps the change, merged with the template's newest. Without that
  line, the next update replaces the file and the change is lost unseen.
  Where an update stops because the template changed the same lines, take
  your lines out, commit, update, and put them back.

## How to work

- `npm run dev` serves the world on localhost and rebuilds on every save,
  including saves to `home.json` and `world.json`.
- **After every change, run `npm run check`.** It type-checks, builds, and
  tests the rules above. Fix anything marked ✘ before you finish. A line marked
  ! is information, not a failure.
- **Look at what you made.** A scene that type-checks can still be pitch
  black, or have the visitor arrive facing a wall. If you can't open a browser,
  run `npm run look`. It writes `look.png`, the view from the main entrance;
  open that file and check it. `npm run look -- --around` writes four pictures,
  one each way, `--at x,z` stands somewhere else, and `--hold <name>` holds
  an item `npm run try-item` is trying. If you can't look at
  pictures either, tell the owner plainly that nobody has seen the result.
- To look at the result in a browser, open the dev address. Add `?xr=emulate`
  for an emulated Meta Quest 3.
- For automated testing, the page exposes `window.__nswpTest`: `state.ready`
  turns true when the scene is up, `portals()` lists the portals,
  `teleport(x, z)` moves the visitor, `face(degrees)` turns them, `step(x, z)`
  steps towards a spot as pointing at the floor would, `where()` says where
  they are, and `goThrough(i)` uses a portal. `controls.view()` lists everything a
  visitor can press and `controls.run("turn")` presses one by its id.
  `console.describe()` says what the headset console shows, and
  `console.pressLabelled("View")` presses something on it by its words.

## Making it ready, and what you never do unasked

**Yours when the owner asked for the world or an item to be made ready,**
since none of these sends anything: `npm run keygen`, `npm run sign` and
`npm run sign-item`. Ask first otherwise. The key is named after `d`
(`~/.config/nswp/<d>.key`) unless `NSWP_KEY_FILE` names another path; never
read, move or print the key file, and never commit or show it. Sign an item
with the key the owner named: the key decides who made it, everywhere.

**Never do these without the owner asking in so many words.** Stop, and say
what will be sent and where:

- `npm run announce -- --yes`. It publishes to public Nostr relays and can't be
  undone. Running `npm run announce` without `--yes` is always safe.
- Publishing a signed item (`nswp-cli.js publish`). It is public and for good.
- Deploying or uploading `dist/` anywhere.
- Changing `url` or `d` in `world.json` once the world has been signed.
- Setting `"webassembly": true` in `world.json` (the owner's choice for their
  own world, below).

## Laying out a home (`home.json`)

Positions are `[x, y, z]` in metres: x to the visitor's right as they arrive,
y up, and z towards them, so things in front of an arriving visitor have a
negative z. `rotation` is in degrees, anticlockwise seen from above. At
rotation 0 an item faces +Z, towards an arriving visitor; 180 turns its back
to them; 90 faces +X.

| Room | What is there |
|---|---|
| `hall` | A floor 16 m wide from z = 5 back to z = −9, with walls 4.5 m high at the back (z = −9) and both sides (x = ±8). The grid runs on past the walls to the horizon. No ceiling, and open on the visitor's side. To hang something on the back wall, put it at z = −8.85. On the left wall, x = −7.85 with rotation 90; on the right wall, x = 7.85 with rotation −90 |
| `open` | The open grid, with a ring of light 24 m across marking the middle and no walls. Nothing to hang things on: stand them on the floor |

| Item | Size and how it sits |
|---|---|
| `portal` | An arched doorway 1.5 m wide and 2.1 m high, standing on the floor, with its sign above. `position` is the middle of its threshold. Leave 2 m between doorways |
| `frame` | 1.2 m wide, 0.9 m high. `position` is its centre, so y = 1.6 is eye height. `args` is one file name from `pictures/`, such as `["tidewater.jpg"]`. The build works out its address and hash. JPEG, PNG or WebP, 1 MB at most |
| `note` | A sign about 2.2 m wide with a dark backing, readable on any wall. It always turns to face the visitor. `position` is its centre |
| `bench` | 1.4 m wide. Someone sitting on it faces the way it faces |
| `table` | 1.2 m by 0.7 m, 0.75 m high |
| `plinth` | 0.6 m square, 1 m high |
| `plant`, `lamp` | Stand on the floor. A lamp is a glowing cube on a pole, with a pool of light drawn under it |

A frame with no picture file yet: leave the frame out, or the owner sees an
empty board. Don't invent an address or a hash. `npm run check` points out a
frame whose picture can never show.

## Writing a scene

A scene is a function in `src/scenes/`, chosen by the one line in
`src/scene.ts`:

```ts
import * as THREE from "three";
import type { SceneContext, SceneHandle } from "../plumbing/types.js";

export async function buildScene(ctx: SceneContext): Promise<SceneHandle> {
  // ctx.scene, ctx.camera, ctx.renderer: plain Three.js objects.
  // ctx.rig: move this to move the visitor. Never move the camera itself.
  // ctx.pause(): `await` it between the heavy pieces of this function. Someone arriving in a headset then sees the stars
  //   go on moving while the world is built. Settled at once for everybody else.
  // ctx.stands: a promise, kept once the menu, the hands and the room stand. Hang on it what your scene loads by itself
  //   (`void ctx.stands.then(…)`); never await it in here, or the world waits for ever.
  // ctx.standing(): every door standing now, for hanging something clear of them.
  // ctx.layout: home.json, parsed. ctx.config: world.json. ctx.arrival: how they arrived, or null.
  // ctx.panel(content, place?): hang a note, a picture or a video of the world's own, for every visitor.
  // ctx.readable(board): name a sign, a lectern or a wall of text of your own that is read close by, so that nothing
  //   the kit says in a headset comes up over it. ctx.panel's need no naming. Returns how to stop.
  // ctx.offerItem(thing, item): a thing in the world that offers an item world.json's items_offered lists; a click or a
  //   tap on it puts it in the visitor's hand and their bag at once. ctx.offerItem(thing, "") takes it away.
  // ctx.play: items in play (where a shot came to rest, supply, the world's own bodies), or null.
  // ctx.scores and ctx.achievements: where world.json names `boards` and `achievements`, or null.
  // ctx.dropPortals(gates): take back doors handed over or added, for doors that come and go.
  // ctx.useHall(hall, { section }): a hall of doors (createDoorHall from nswp-sdk/three), placed and added to the
  //   scene by you; its doorways are this world's doors, listed in "Doors here", walkable past where the scene ends.
  //   Every doorway is clear glass from its first frame, its world's soft picture (a door's `soft`) a stand-in until
  //   the full one takes its place as the visitor nears (`sharpen: "near"`, the default since kit 0.168.0, or "never"). `arriving: true`: a page's doors appear
  //   nearest first and settle, the end arch travelling back; `hall.again()` starts over; `endWords(doors)` says
  //   your words over the end of an empty hall ("Search above"), or null for none. `walls: true` (or { color,
  //   height, density, motes }) stands glowing walls behind its doors, following its end arch.
  //   A hall fed from a search, a feed, a ranking, a starter set, a shop or another key's list passes `through` to
  //   createDoorHall (`through: "feed"`, say): it then stands no door to a world found only through doors.
  //   `section: false` lists none of its doors in the menu, for a scene with a list of its own: ctx.takeDoor(door) then
  //   goes through one, whether its doorway stands just now or not.
  // ctx.glowWalls({ segments, runs, color, height, density, motes }): glowing walls where the place ends, light only.
  // A world with an editor of its own (building in it): ctx.editingBlocked() and ctx.editorRayBlocked(slot) say the
  //   kit has the input (its menu, the keyboard, a panel, a crossing), ctx.editorCovered() that the view is covered,
  //   ctx.editMenu(tab) opens the menu at a tab and ctx.closeEditor() closes it, and ctx.editView(change, [x, z])
  //   changes the model or the view under the kit's comfort fade, putting the visitor at [x, z] if they may stand there.
  //   ctx.visitWorld(url, title, naddr, entryPoint) takes them to a world chosen there, through their Airlock's card.
  //   ctx.editorXR() is renderer.xr, to listen to the controllers before a session is attached.
  // A game's HUD of its own: ctx.gameArm() is the place on the left forearm to hang it in a headset (shown while that
  //   arm is raised and the menu shut), ctx.gameHealth() is { value, full } in play or undefined, ctx.gameItems() says
  //   items may be used here, ctx.crossingActive() that a crossing's walls are up (stop the HUD), ctx.gamePosition()
  //   where the visitor stands (the rig; ctx.camera is the head).
  // In a brisk world ("A brisk world", below): ctx.briskBody() is how the visitor is held (feet, tall, down, airborne,
  //   speed) or null, ctx.closerLook() how many times closer they look, ctx.crouchDives() that a swimmer wants to go
  //   down, and ctx.plantBody() ends a jump before you put them somewhere else.
  // ctx.comfort: how the visitor moves in a headset, theirs to choose and yours only to read: `move` and `turn` are
  //   "smooth" or "steps", `moveHand` the hand whose stick walks. Read it each time, as in "which stick walks" on a
  //   sign of yours (`ctx.comfort?.moveHand ?? "left"`); it can change at any moment, and is undefined at first.
  return {
    update(t, dt) { /* every frame; t and dt are in seconds */ },
    canStand(x, z) { return true; }, // false inside walls and past edges
    freeCursor: undefined, // () => true while a desktop editor of yours wants the cursor left free (the mouse not held)
    feel: undefined, // () => "brisk" for a livelier way of moving at a desk ("A brisk world", below)
    openDoor: undefined, // (door, immersive) => where a hall's door leads, or null where you opened a page of your own site
    hideFromPreview: [], // objects about one visitor, left out of the world's preview picture
    figureStyle: undefined, // other people's colours fitted to yours: { palette: ["#4b5320", "#c2b280"] }; left out, as they chose to look
  };
}
```

- **Leaving and arriving.** The plumbing does both. A visitor who came
  through an Airlock starts inside a small round room, the chamber, whose
  doors open when the scene is ready; as they leave, its walls rise round
  them. If they left a headset session to get here, they stay in the headset
  where their browser carries it: the plumbing asks for it first thing, before
  the scene is built, and shows the kit's quiet room ("Arriving at …") until
  the world is drawn. It knows they did from the arrival (`#nswp=`, which the
  plumbing writes); a world that arrives by a fragment of its own instead says
  so to `arriveImmersive` in `src/boot.ts` with `immersive: true` (kit 0.159.3
  or later). A world that needs more from the headset session than the kit
  asks for (`local-floor`, `hand-tracking`), such as `"layers"` for projection
  layers and multiview, names it in `src/main.ts` before `startWorld()`:
  `sessionFeatures("layers")` from `nswp-sdk/three` (kit 0.163.0 or later).
  Every session the plumbing asks for then carries it, always optional, so a
  browser without it still lets them in. Don't wrap `navigator.xr.requestSession`.
  The built page loads the kit's `early.js` before any module
  so the browser's word is heard however early it comes: leave it first. Where the
  browser doesn't carry it, one large **Enter VR** is the first and only thing
  they are asked. **Don't add anything to that
  moment:** no splash screen, no "click to start", no intro to dismiss, no
  confirmation before a portal. Each one is another action in a crossing that
  already costs three. A scene that takes long to build says
  `await ctx.pause()` between its pieces, or builds after `buildScene`
  returns: in one long piece it holds the stars still in front of someone
  arriving in a headset.
- **Hands in a headset.** The plumbing already reads any controller and
  tracked hands: a stick turns and steps, a hand turned palm up shows the
  menu's arch on that forearm (every face button, B and Y too, is the
  world's: no button opens the menu), and a visitor
  can choose smooth walking under **Moving**. To let them pick something up,
  call `ctx.grabbable(mesh, { release: "return" })` (`"stay"` leaves it where
  it is put). Give the mesh a `name`. What they hold moves on their screen
  only. A ring shows by itself where a near hand can take it: draw none of
  your own. `may: () => true` or a few plain words says whether it may be
  taken now, and `grips` names the places to hold. `ctx.grabbable` returns
  how to take the thing back (it broke, the round ended), and
  `ctx.letGo(mesh)` makes a hand drop it where it is, never as a throw. The
  kit's docs/controls-kit.md, "The ring where a hand can take a thing", has
  every option. A thing of your own held as a Bag item is (a blaster, a torch):
  `ctx.hold(thing, how, { use, second, onSecond })`, and the kit does its
  hands, its tag, the other hand taking it and the room seeing it. At a desk
  and on a phone it is drawn over the world so a wall never cuts into it, and
  true to depth in a headset; for a held thing your scene draws itself,
  `drawnOver(thing, true)` from `nswp-sdk/three`.
  **Never make a stick, a grip or a button the only way to do
  something a visitor needs.** Most visitors have a mouse, a touch screen or
  a single pinch, so everything must also work by pointing and selecting.
  Don't load a controller's or a hand's 3D model from another site: it tells
  that site which headset each visitor owns.
- **Games.** Say what a player can mean with `ctx.controls.means([...])`
  (never name a key): the kit hears it from every way of playing, and a
  click or a tap on a thing you name (`things`) means it on that thing. With
  `"items": "play"` in `world.json` and rooms, `ctx.play` tells you where a
  shot came to rest (`onLanded`), lets you say how many a visitor carries
  (`supply`) and gives your own bodies an item (`bodyHolds`, `sendFor`).
  Nothing of it is said to the room. A value of your world's own that the
  room should share (a hall's state, who is in it) is `ctx.say(name, value)`
  and `ctx.heard(name, fn)`: the name `<world>:<word>`, the value JSON of 4096
  bytes at most, the latest at most once a second, and a value someone sends
  checked before your world acts on it. A round is yours: `ctx.controls.setPlaying(true)`
  while it runs, and `false` as it ends. While it runs, closing the page asks
  first, so a slip of the fingers doesn't lose the game; going through a door
  doesn't ask. `ctx.controls.offer({ pad: true, says })` offers someone on a
  phone a stick, with Fire, Reload and Crouch for the ones you mean. Where you
  mean `crouch`, the kit lowers the view and slows the walk while it is held;
  don't move the camera for it yourself. In a headset they crouch themselves.
  Name `boards` (NSWP-15) or `achievements` (NSWP-16) in `world.json`, with `scores` or `achievements` in its capabilities, and
  `ctx.scores.record(board, n)` and `ctx.achievements.earn(id)` keep them;
  posting is the visitor's own press. A score is kept against the world's
  own coordinate, so only once the world is signed. The guides:
  [controls](https://github.com/PR0M3TH3AN/Nostr-Spatial-Web-Protocol--NSWP-/blob/main/docs/controls-in-every-mode.md),
  [a game with items](https://github.com/PR0M3TH3AN/Nostr-Spatial-Web-Protocol--NSWP-/blob/main/docs/a-game-with-items.md).
- **Units and axes.** Metres. Y is up. A visitor arrives at `main-entrance` in
  `world.json` (by default `[0, 0, 4]`) facing −Z, with their eyes about 1.6 m
  up. Put the things they should see first in front of them, at negative Z.
- **Where they arrive.** Move `main-entrance` in `world.json` if the scene
  needs a different start. `position` is in metres. `yaw` is in degrees, like
  every other angle in this folder: 0 faces −Z, 90 faces −X (their left).
  Check with `npm run look` that they don't arrive facing a wall.
- **The plumbing adds nothing you can see.** No lights, no floor. A scene that
  adds neither is black. `createHome()` from `nswp-sdk/home` adds both.
- **The look.** The home is drawn in the grid look: a dark ground ruled with
  light under a night sky, and things of dark metal seamed with light. You can
  use the same pieces in any scene (`src/scenes/game.ts` does), all from
  `nswp-sdk/home`:
  - `createEnvironment(accent)` is the sky, the ground and the skyline. Call
    its `update(t)` each frame.
  - `new MeshBuilder()` collects everything that stays still and hands back
    one mesh. Set `builder.tone = metalTone(groundColour)` first.
    `builder.at([x, y, z], degrees)` places and turns what is added next.
  - Ready-made parts add themselves to a builder: `addWall(b, length,
    height)`, `addBench(b, colour, { length })` (or `ctx.bench`, below),
    `addTable(b, colour)`, `addLamp(b)`,
    `addPlant(b, colour, seed)`, `addPlinth(b)`, `addTree(b, leafColour,
    seed, height)`, `addCrystal(b, size, seed, [x, y, z], degrees)`, and three
    sculptures centred on the builder's place: `addKnot(b, size)`,
    `addGyro(b, size)`, `addSpiral(b, size)`. A bench, table, lamp, plant and
    plinth hand back their `footprint` where you placed them, and a bench its
    `seat` too: pass them to `ctx.solid` and `ctx.seat` (below).
  - Shapes of your own: `b.box([w, h, d], [x, y, z], { bevel, panel, glow,
    shade, color })` (the second triple is its centre; `bevel` cuts the edges
    so they catch light; `glow: 1` makes it a light), `b.lathe([[radius,
    height], …], [x, y, z], sides)` for anything round or tapered, and
    `b.line(from, to, width, facing)` for a strip of light on a surface.
  - Finish with `const metal = createAlloy(accent)`,
    `scene.add(builder.build(metal))`, and `metal.tick(t)` each frame.
    Something that moves is a builder and a mesh of its own.
  - `createHalo(colour, size)` is a soft glow to put round anything that
    should seem to give off light.

  Prefer these to Three.js's plain boxes and spheres: next to modelled things
  a plain box reads as unfinished. A scene doesn't have to use this look at
  all: it is the owner's.
- **Light it more than seems necessary.** You can't see the result, and a
  headset's screen is dimmer than a monitor. The kit's things need no light:
  they are drawn at their own brightness. Anything you add with Three.js's
  ordinary materials does: `new THREE.HemisphereLight(0xbfd0ff, 0x1b2a24,
  1.6)` or about that. Give dark scenes things that glow (`glow` faces,
  halos) to steer by. Then look.
- **Signs.** A sign made to be read from across a room is a wall of letters
  to someone standing next to it. Two rules. On a flat screen, say what
  something is beside the controls, not in the world: `ctx.controls.setTarget(
  name, [a line or two about it, how to use it])` while it is pointed at. In
  the world, keep a sign the same size in the visitor's view with
  `viewScale(distance, { at })` from `nswp-sdk/three`, every frame. Names over
  doors, which the plumbing draws, are already right.
- **Portals.** `ctx.addPortal({ url }, { label, position, rotation, color })`,
  or `ctx.addPortal({ coordinate: "37300:<key>:<name>" }, …)` for a world named
  the way `home.json` names one.
  `position` is where the doorway stands on the floor. The plumbing does the
  rest: it animates the doorway, looks up the place's name for the sign, and
  handles clicking it, pointing at it in VR and walking through it. A door
  that doesn't open (the visitor's browser said no, or never answered) puts
  them a step back out of it, says so, and works again: the plumbing does
  that too. A portal works whenever it is visible. For an exit that appears later, either add it
  later, or add it at the start and set `gate.group.visible = false` until
  then.
- **Casual and intense.** There are two ways to move, and the menu calls
  them the same thing at a desk and in a headset. Intense is what a visitor
  gets on both. At a desk: the mouse looks, W A S D walk, Shift runs, F or a
  click uses what is in the middle of the view, a doorway is walked into and
  never clicked, Escape brings up the menu. In a headset: walking and turning
  smoothly, and the first time, the menu comes up at a note saying so, with
  "Move in steps instead" (the kit's `MOVE_NOTE`). Casual is one press away in
  the menu: at a desk, click where you want to stand and drag to look round;
  in a headset, stepping. Keep both working in your scene. The plumbing does
  both, and adds Fullscreen. While the desk's intense way is on, the mouse pointer
  is hidden and has no position: if your scene reacts to clicks, aim from the
  middle of the view, not from where the mouse is. The first time the view takes
  the mouse, the kit says so, and that M or Esc opens the menu: don't say it again.
- **A brisk world.** A scene that returns `feel: () => "brisk"` has a livelier
  way of moving at a desk, casual and intense alike. It is asked every frame,
  so it may hold in one part of a world and not in another. They walk at 3.6 m
  a second and sprint at 6.5 (Shift), walk slowly with Alt, jump 0.75 m, crouch
  low with Ctrl or C whether or not you mean `crouch`, pull their feet up onto
  things by crouching in the air, and look 3.5 times closer while the right
  mouse button or Z is held. The intense way,
  E uses things as F does. Nothing changes in a
  headset, on a phone, or in a world that doesn't ask. Help in the menu names
  the keys by itself: don't write them on a sign. For floors and ceilings of
  your own, return `ground: { floor(feet), fits(feet, tall), land(feet) }` too,
  in heights from the floor they last stood on; left out, the floor is flat.
  Also there: `swims`, `shortcuts` and `leftFree` (`src/plumbing/types.ts` says
  what each means).
- **Something of the headset's own in front.** A scene that reads the headset's
  controllers itself asks the kit's `handsOff(session)` first (`nswp-sdk/three`).
  While it is true, the headset's keyboard or menu, or the browser's own panel,
  is up over the world, and what the hands do is meant for that.
- **Moving around.** The plumbing gives every visitor two ways to move:
  W, A, S, D on a keyboard, and stepping, which is pointing at the floor and
  selecting (a click, a tap, a trigger pull or a pinch) to stand there. In a
  headset a step is a jump of at most 5 m, never a slide, paced so nobody
  goes faster than a run. On a flat screen it
  is a walk at the keys' pace to a spot 6 m off at most, so a tap doesn't
  lurch the room. A press while they are walking adds to the path from where
  the last press ended, the view turns to face the way they walk, and two
  presses close together are a run straight there. Stepping is the only way to move for someone on a phone or
  in a headset, so a scene bigger than a room must keep it. The floor is the
  plane y = 0.
- **The camera and the People list** come with the plumbing: a picture, a
  selfie and a short clip saved to the visitor's device, and a list of who
  else is in the room. Recording a clip shows the others a light. If your
  scene has things that shouldn't be in a picture, list them in
  `hideFromPreview`: the camera leaves those out too.
- **Sound.** Every world has sounds without doing anything: recorded steps,
  presses and doors, a room's hum, a piece of music, and a Sound menu where a
  visitor sets their own volumes and plays their own songs, and a Wavlake tab
  where they search Wavlake's catalog and play it through their own player
  (played from `https://stream.wavlake.com`, the one host your page's
  `media-src` lets in besides its own; the catalog comes from Wavlake's relay,
  under the `wss:` the page already reaches). The recordings
  are in `vendor/nswp/sounds/` and are not yours to edit: they are replaced
  per world, in `sounds/`. To give the world
  its own, put files in `sounds/` and name them under `"sounds"` in
  `world.json` (see `sounds/README.md`). From a scene, `ctx.sounds.play(cue)`
  plays one of the cues. Sound of the world's own (a choir, an organ, a
  machine) is made in `ctx.audio.context` and connected to `ctx.audio.music`
  or `ctx.audio.effects`, never to the context's destination: so it is at the
  visitor's own volume and in the room's echo. `ctx.nextMusic()` goes on to
  the next piece of the world's music, at the visitor's own mix. Don't play sound any other way:
  no `<audio>` tags or audio contexts of your own, nothing from another site,
  nothing before the visitor's first touch, and nothing that goes round their
  volumes.
- **The console in your style.** `"ui"` in `world.json`: `hud` is `"full"`,
  `"restyled"` or `"own"`; `skin` gives `accent`, `ink`, `glass`, `warn`,
  `corners`, `type`, `icons`, `bar`, `size` and per-piece looks (`bar`,
  `console`, `panels`, `prompts`, `meters`); `mark` gives `corner` and `dim`.
  At `"own"` the scene draws its HUD and must say its actions with
  `ctx.controls.means`. Never draw a menu that could be taken for BitPortal's:
  a menu of your own goes behind your world's tile beside the arch
  (`ctx.controls.worldMenu`), and a button that opens the console calls
  `ctx.controls.openMenu()`. Never hide the mark or take a way back (the M key,
  the summons: the key left of 1 alone, a tap on the mark, a palm turned up).
  Shift with the key left of 1 is the world's, for a console of its own.
  Games: a game with a menu of its own follows the kit's game interface
  standard (NSWP `docs/world-owned-interface.md`): the key left of 1 and two
  fingers held still open the game's menu or pause first, and only the arch
  opens the visitor's controls; a button of the game's may point to the arch,
  never open those controls itself. Give the game's menu as a tab the kit
  draws (`worldMenu({ name, icon, tabs })`, as `src/scenes/game.ts` does),
  which works the same at a desk, on a phone and on a headset's forearm; or,
  for a menu the game draws itself, `worldMenu({ name, icon, press, toggle:
  true })`: the arch is then a toggle, and while BitPortal's controls are up
  the game's tile is in the arch's spot, only to go back to the game. Never
  draw the game's own mark over the arch yourself. A game drawn by itself
  must still be playable in a headset, where a page of its own isn't shown.
  Stop play on `"menuOpen"` and bring the same view back on `"menuClose"`
  (`ctx.controls.onSignal`). A game's Sign in press is
  `ctx.controls.run("signer")`: the kit's own sign-in, never a form of the
  game's, gone once they are signed in.
  Fix every `ui` warning `npm run check` gives.
- **The room's echo.** `"acoustics": { "reverb": { "decay": 4.5 } }` in
  `world.json` makes the place sound like a room of that size (see
  `sounds/README.md`); `ctx.acoustics(…)` changes it as the visitor moves
  through it. "Room echo" is the visitor's to turn off. For a moment of the
  world's own, `ctx.holdMusicBack(reason)` steps the place's music back and
  returns how to bring it up.
- **The words of what is sung.** For a performance of the world's own,
  `ctx.captions(singer)` shows its words on the visitor's screen and in a
  headset as they are sung (NSWP-18). It follows the visitor's own "Words
  of what is sung": where they turned it off, the words are hidden. Don't
  show the words another way where it is off.
- **A jukebox.** For a `Jukebox` from `nswp-sdk/music` (NSWP-18, "A
  jukebox"), `ctx.jukeboxChannel()` is the room as it needs it: the same
  object while the visitor is in the same room, null while they are in none.
  Ask each frame and call `juke.setChannel(channel)` only when it is a
  different object (that listens to the room afresh). It carries only the
  jukebox's words: the room's others stay the kit's, so never make a channel
  of your own over the room.
- **Music the world performs (`"music"` in `world.json`, beside `world`).**
  The works it performs, by their ids, each brought into `music/<work>/` by
  `node vendor/nswp/nswp-cli.js music add <work>` and pinned there. Where it
  names any, the build serves the kit's music engine at `music/kit/` (from
  `vendor/nswp/music/`, with its provenance and licences) and each work
  beside it. The parts are made on the visitor's device by `nswp-sdk/music`.
  - It is the site's own setting, never part of the signed announcement.
  - The engine is WebAssembly, so it needs `"webassembly": true`: ask the owner
    (see WebAssembly below).
  - Never fetch a work, the engine or a soundfont from the archive's site in
    the page: everything is served from this site.
  - Never edit a work's files or the engine by hand. Bring a work in again
    with `--update`. `npm run check` fails on a file that isn't the one
    pinned, or on a work named and not brought in.
- **Music between visitors.** A visitor can share the music they are playing
  with people near them, and others hear it only if they turned that on. It
  fades with distance. To have none of it in your world, set
  `"sharedMusic": false` in `world.json`. You can't turn it on for anyone,
  and mustn't play one visitor's music to another any other way.
- **Things people carry (NSWP-17).** `"items"` in `world.json` is the
  builder's to set: left out (or `"allowed"`, or `"play"`) the one thing
  each person holds is drawn, since a world has items unless it says
  otherwise (kit 0.58.0); `"none"` turns them off, and then nothing
  carried is drawn and no model is fetched for the world. The plumbing does it all (`createItems`, `addBagControls`). Don't
  draw an item any other way: every model is checked against the hash its
  maker signed and counted against a budget before it is shown, and a
  marker stands in for one that fails. A world never changes a visitor's
  bag. Don't set `"items"` for the builder: it changes what their world
  announces. The same goes for `"items_only"` and `"items_refused"`, a
  world's own lists of the items it takes (NSWP-17, "A world's lists"). An
  item they refuse is drawn on nobody, does nothing, and says "Not allowed
  here" in its holder's Bag; it stays in their bag. The plumbing does it
  (`itemLists` to the presence and the Bag): don't check items yourself.
  The same goes for `"stock"` (NSWP-17, "What a world stocks"): what this
  world sells as a shop, for the share a maker may offer it, signed in its
  announcement. It's the owner's to set: never add to it or take from it
  for them. Selling isn't switched on yet.
- **Trying an item before it is signed (NSWP-17).** `npm run try-item`
  checks a description and puts it and its files in `try/`, which
  `npm run dev` serves and `npm run build` leaves out. The plumbing hands
  `try/items.json` to `createItems({ trying })` only where the page is on
  the builder's own machine (`isTryingHost`), and the Bag shows each as
  "Try: …", seen only by them. With something tried, the Bag is there even
  where no signer is named (`npm run dev` over http names none). A tried item
  stands in for an `items_offered` coordinate with the same `d`, so a press
  on the thing that offers it holds the tried one; nothing is put in a bag.
  Never hand the kit unsigned items any other way, and never put `try/` in
  what is deployed. Running `npm run try-item` is
  safe; `npm run sign-item` is yours only when the owner asked for the item
  to be made ready (above).
- **An item's own files (`items/`).** An item made for this world keeps its
  files in `items/`, named by their hash: `make-item … --host
  https://<this world's address>/items/ --files items`. The build serves them
  at `/items/` with `Access-Control-Allow-Origin: *` in both header files,
  and `npm run check` fails if an item made here (`*.item.json`,
  `signed/items/`) names a file at this world's address that isn't in
  `dist/`. Don't serve an item's files from any other folder of this site.
- **WebAssembly (`"webassembly"` in `world.json`, beside `world`).** Off
  unless it is `true`. Then the build lets this world's page run WebAssembly
  (`'wasm-unsafe-eval'` in its `script-src`), and nothing else changes. It is
  the site's own setting, never part of the signed announcement. It is off by
  default as one more layer of defence: WebAssembly lets a page compile code at
  runtime from bytes it fetched, beyond the files it shipped, and most worlds
  don't need that. One whose engine is shipped as WebAssembly (Godot, a voice or
  a physics engine) does. Turning it on is the owner's choice: if the work needs
  it, say so and ask. Never add `'wasm-unsafe-eval'`, `'unsafe-eval'` or
  anything else to the page's rules by hand: `npm run check` fails if `dist/`'s
  rules don't match the setting, and on `'unsafe-eval'` whatever is set.
- **Items that do something (NSWP-17).** An item's own code runs only in
  the locked box (`item-box.html`, written by the build, served under
  `ITEM_BOX_CSP` and none of this site's other content rules), only for its
  carrier. Never run an item's script any other way, never add to what that
  page may reach, and never loosen this site's own content rules to make a
  host serve it. What an item sends out sticks to any mesh of the scene:
  nothing of the builder's has to be an item. A scene that wants to react
  to being struck does it with its own code and rule, never by running the
  item's.
- **A shared screen.** A visitor at a desk can offer their screen to the room.
  It is sent only to people who choose to watch, who see it on a panel of
  their own. The plumbing does it. Don't show anyone a screen they didn't
  choose, and don't record one.
- **Muting and blocking.** In the People list a visitor can mute someone's
  voice, mute their music, or block them. Someone they blocked
  everywhere, in their own client, is kept apart from them here too: the
  plumbing reads that from the arrival and reports new blocks as they leave. A block happens in their own browser and nobody is
  told. The plumbing does it; don't publish, log or send who blocked whom.
- **Staying joined.** A visitor who was in a room where they came from
  arrives joined here, and one who is joined here stays joined where they go
  next, with their microphone if they have told their own client it may
  travel (NSWP-02, "Staying joined"). The plumbing does both, and keeps them
  joined through a refresh. Don't join anyone to a room from anything but the
  arrival context: a link is something anyone can write.
- **Other people.** In a room, each visitor is the kit's **Docent**, a
  robot, in their *look*: its shell, trim and glow, its finish, what is on its
  head (or the hat they wear), and what its eye and chest screens show (their
  picture, their banner, their mark, or an emoji). Their look is theirs, or
  one their key generates. The plumbing draws them, walking, at their size in
  a headset, sitting, with what they hold. To fit them to your world, return
  `figureStyle` from your scene: `{ palette: ["#4b5320", "#c2b280"] }` fits
  their colours to yours. That is all a world changes: `material` and `omit`
  were the old figure's, and the kit reads and ignores them now. Their mark is
  on the Docent's chest whatever you do: it is how people recognise each other
  from world to world.
- **The Docent's file is served by this world** (`dist/docent/kit/`, copied
  from `vendor/nswp/docent/` by the build), with the kit's held hands
  (`hands/kit/`) and sounds (`sounds/kit/`). The kit fetches them from this
  site and from nowhere else. Without `docent/kit/`, every other visitor is a
  plain stand-in. `npm run check` fails if any of them is missing from `dist/`.
- **Their look is changed in their own client, never here** (NSWP-05,
  "Changing a look"). The menu's "Change how you look" takes them to it:
  BitPortal draws "Your look" over every world opened from it, with their
  body live beside the choices. Don't keep a look of a visitor's in this
  world's own storage, or offer an editor of your own: a look kept by a world
  would be that world's, and follow them nowhere.
- **Walls and edges.** Return `canStand(x, z)` from your scene. Both ways of
  moving ask it first, so one function keeps visitors out of walls. Keep them
  0.3 m back from every wall, or they end with their face inside it. A step is
  checked every 0.1 m along its way, so a wall at least 0.3 m thick can't be
  stepped over. Don't push
  the visitor back yourself: someone walking about their real room in a headset
  can step through a virtual wall, and moving them against their will makes
  people ill.
- **Benches.** A kit bench is one line: `ctx.bench([x, 0, z], { facing,
  length, builder })`. It is drawn into your `builder` (call it before
  `builder.build`; without a builder it is a mesh of its own), solid, and a
  seat for one person every 0.6 m of its `length` (1.4 m left out, which seats
  two; 0.6 to 12 m). `says`, `onSit` and `onStand` are a seat's, below. A
  home's `bench`, `table`, `lamp`, `plant` and `plinth` are solid by
  themselves, and its benches are seats.
- **Glowing walls.** Where the place ends, `ctx.glowWalls({ segments:
  [{ from: [x, z], to: [x, z] }], color, height, density, motes })` stands a
  wall of light rising from the floor and fading to nothing, with traces
  running along it (`runs` for a corridor's two sides). It is light only:
  nothing points at it, presses it or stands on it, so make the edge solid
  yourself (`ctx.solid`, or `canStand`) if people mustn't cross it. Seen at an
  angle it tints what is beyond and never covers it. The plumbing keeps it in
  time, and it stands still for a visitor with Motion off. Never stand one in
  front of a door, a panel or a person. A hall of doors stands its own with
  `walls: true`.
- **Solid things and seats.** Make every table, plinth and model of
  your own that people shouldn't walk through solid: `ctx.solid(addTable(b,
  colour).footprint)`, or `ctx.solid({ at: [x, z], w, d, facing, height })`
  for your own (metres; `facing` in degrees, 0 toward +z, 90 toward +x; `w`
  across, `d` front to back, before it is turned). The keys, a click's walk, a
  stick and a headset's step all stop at its edge, a person's width off it, and
  a thing thrown flies over it above its `height`. Your `canStand` needs no line
  for it. Say a seat of your own with `ctx.seat({ at: [x, y, z], facing,
  height, w })`, and people can sit on it: a press on it,
  or "Sit down" on the bar near it, walks them there and seats them facing
  out, with the view lowered at a desk and on a phone, and everyone in the
  room sees them seated. "Stand up", or any walk, stands them. Give a seat its
  own words with `ctx.seat(seat, { says: "Sit in the front row" })`, and hear
  `onSit` and `onStand` if something should happen then. Don't seat or stand
  anyone yourself. Each returns how to take it away again.
- **A character that talks.** `ctx.talk({ who, name, conversation })` (the
  kit's docs/controls-kit.md, "Talking with a character"). `who` is the thing
  a press meets, standing where its origin is. A click, a tap or the trigger
  on it opens its conversation in a panel beside it, clear of its face (under
  it on a phone held upright); a line is said by the same presses, or ↑ ↓ and
  F, never a number key. The answer pointed at lights up, in a headset and
  under a mouse. Walking about 4.5 m away ends it. Write the
  conversation as data (`Conversation` from `nswp-sdk/dialogue`: nodes that
  say a line, offer options and set flags) and check it with
  `checkConversation` as you write it. Its story is kept in the visitor's
  saves for this world (`world.json`'s `d`), so a line can greet someone it
  has met (`when` a flag you set). Give `host` what it may ask of your world:
  what the visitor has, and what to do on `{ do: "…" }`. Give a Docent
  (`createDocent` from `nswp-sdk/three`) as `face` and its eye speaks each
  line. A Docent is posed from its `head`: put the head where it stands, at
  `DOCENT_STANDING_EYES`, leave its group at the origin, and give `who` an
  unseen body standing there (`new THREE.MeshBasicMaterial({ visible: false
  })`: a ray still meets it). Don't open or close it yourself except through
  the talk it returns (`open()`, `close()`, `isOpen`).
- **A payment that is open.** While a visitor has a payment, a tip or a
  purchase to answer, the kit puts nothing else to them: what you asked comes
  back at once, not asked, with the words to show. If your world opens the
  sign-in address some way of its own, ask `worldSigner().paymentFirst()` (from
  `nswp-sdk/three`) at the press, and do nothing where it is true: the visitor
  is already being told to finish the payment first.
- **Asking for words.** `await ctx.ask({ title, maxLength })` when a visitor
  presses something of yours that needs their own words: a name, a message, a
  question to a character. It is the one way that works in a headset, where a
  text box on the page can't be seen: never make an `<input>` of your own for
  it. It answers with one line, trimmed and no longer than `maxLength` (280
  left out, 2000 at most), or `null` where they gave up, wrote nothing, went
  through a door or took the headset off, so always have something to do with
  `null`. One at a time: asked while something is being written, it answers
  `null` at once. You hear no key press and no microphone, only the words. Ask
  at their own press, never as they arrive, and never for a password or a key.
  Words you show to other people are a stranger's: draw them as text, never as
  HTML.
- **A row to write in, in the menu** (`kind: "field"`). In a headset its keys
  are on the menu itself. Say what it holds now, `holds: () => sign.words`,
  so that it opens with that and one letter can be changed. `fits` brings
  keys that fit: `"number"`, `"color"`, or `"plain"` for an address or a
  search. `does: "Save"` names the key that ends it. Words not sent are kept
  only where the row says what they are about, `about: () => sign.id`.
- **How far something is, in the menu.** `kind: "line"` with
  `progress: () => done / all`: 0 to 1, or `null` while nobody knows how far.
  A bar stands under the words, only to be seen. Never use a slider for it: in
  a headset that looks as if it could be moved. Say in the words what is going
  on, as an older kit shows them alone.
- **The visitor's position** is `ctx.camera.getWorldPosition(v)`. It works the
  same in VR and on a flat screen.
- **Your own interactions.** A click on something solid never steps: the
  plumbing only steps when the floor is the first thing under the pointer. On a
  flat screen, listen for pointer events on `ctx.renderer.domElement`. In VR, listen for `select` on
  `ctx.renderer.xr.getController(0)` and `(1)`. Use only `select`: controllers,
  hand pinches and gaze-and-pinch all send it, so the world works on every
  headset. Don't read controller buttons or thumbsticks for anything essential.
  In a headset the plumbing already shows what a press would act on: a short
  line from the hand and a dot on the thing, there only while a press would do
  something. It knows doors, people, panels, the menu, and everything you name
  with `ctx.controls.means(…, { things })`. So name your things there rather
  than listening for `select` yourself, and draw no pointer of your own.
  On the kit's menus it does more (the kit's `createMenuAim`): a light tick as
  the hand comes onto a button, a press just beside a button is that button's,
  and near an open menu a faint line shows the way to it. The kit knows which
  of its own rows a press beside them may set off. From kit 0.180.0 a row of
  yours, a button on a sheet or panel you draw, and a button on a crossing
  card take only a press on themselves until they say they are harmless:
  `ctx.controls.add({ id: "map", section: "game", label: "Show the map", careful: false, act: () => showMap() })`.
  Say it of each that only opens, shows or changes something the same press
  puts back, never of one that pays, sends, deletes, leaves or starts over.
  From kit 0.181.0 a panel you draw yourself lights its buttons too, once it
  names them: `buttons: () => [{ id, x, y, w, h }]` beside its `onPress`. And
  the word More on a line the kit says gives way to a door or a thing you
  named behind it, so a press right after arriving is the door's.
- **Saves.** `worldSaves()` from `nswp-sdk/three` keeps a visitor's progress: `load(slot?)`, `save(text, slot?)`, `clear(slot?)`. On their device at once, and with their account when they are signed in here: the first at once, then the newest at most every five minutes and as they leave. `save(text, slot, { now: true })` sends a save the visitor pressed for at once. Use it in place of `localStorage` for anything a visitor would want on their next device. Never put a key, a password or anything about another person in a save, and never try to read where one is kept: the visitor's signer decides that.
- **Text.** `textSprite(text, color, widthInMetres)` from `nswp-sdk/three`.
  Labels cost one draw a page, not one each: `textSprite`, `speechSprite`,
  the kit's door signs, name cards and the glows of `home.json`'s lamps are
  drawn from one shared atlas (the kit's release after 0.161.0). Use them for any words
  in the scene rather than a canvas texture of your own on a plane or sprite,
  which is a draw of its own. Place, hide, fade and dispose one as any sprite.
  To change its words, call `setLabelText(label, words)` from `nswp-sdk/three`:
  only that label is sent again. `{ atlas: false }` as the last argument gives
  a label its own sprite and draw; use it only for one that must sort on its
  own against something see-through right beside it.
  In a headset the page around the scene is gone, so anything a visitor must
  read belongs in the scene. Put it on a sign where they will look. For
  something that must follow them, such as a score, add a small sprite to
  `ctx.camera`, low in view (around `[0, -0.3, -1.5]`), never across the middle.
- **The controls.** Everything a visitor can press comes from one list,
  `ctx.controls`. The plumbing draws it as a HUD on a flat screen and as a
  console in a headset (on the wrist, or from a small Menu button), so a thing
  added once appears in both. It already holds the way back to the visitor's
  lobby, the room and microphone, Enter VR, Turn around, and a Display section
  where the visitor changes the colours.
  - A button: `ctx.controls.add({ id: "reset", section: "game", label: "Start again", icon: "turn", act: () => restart() })`.
    Add `hotbar: true` to keep it on the row at the bottom (six at most),
    `short: "Reset"` for the word under its key, and `on: () => boolean` if it
    is something that is on or off.
  - A section of your own: `ctx.controls.addSection({ id: "game", label: "Game", note: "What to know first." })`.
  - A few words for a moment: `ctx.controls.say("Three lanterns left")`.
  - Icons are named: `home`, `door`, `turn`, `room`, `mic`, `list`, `vr`,
    `look`, `help`, `save`, `step`, `link`, `check` and a few more, in
    `vendor/nswp/sdk-types/ui/icons.d.ts`.
  - Don't add HTML buttons to `src/index.html`: they can't be reached in a
    headset, and they won't match. Don't restyle the kit from outside; set
    the world's accent in `home.json` (`room.accent`) and it follows.
  - Don't call it a system menu or a safe menu: it is this world's own.
  - **When the scene has an interface of its own** (a score, a toolbar, keys
    for playing), turn the controls down so they don't compete with it:
    `ctx.controls.setPresence("quiet")` leaves one small mark, in the corner
    set by `ctx.controls.setCorner("top-right")`, and it still opens
    everything. `ctx.controls.setKeys({ hotbar: false })` frees the number
    keys, `{ menu: "p" }` moves the menu key, and
    `ctx.controls.claimInput(true)` takes every key until you give them back.
    `src/scenes/game.ts` does this. The same can be set for the whole world in
    `world.json`: `"controls": { "presence": "quiet", "corner": "top-right" }`.
  - `"hidden"` shows nothing at all. Use it only for a moment that shouldn't
    be interrupted, or when the scene draws these things in menus of its own,
    and then they must all be there within one action: the way home, leaving
    VR, the room and the microphone, turning and stepping, and the world's
    address. A visitor counts on finding them in every world.
- **A scene that differs each visit** (a random level) still has one preview
  picture, of whichever version was drawn when it was taken. Say so to the
  owner, and remove the `rooms` capability: visitors in a shared room would
  each see something else.

## Keeping it fast

A standalone headset draws every frame twice, 72 to 90 times a second, on a
phone's processor. For a world that stays comfortable there:

- Keep the whole scene under about 100,000 triangles and 50 draw calls.
  Merge or instance repeated objects. Words are cheap when they come from
  the kit (`textSprite`, `speechSprite`: one draw a page of them); a canvas
  texture of your own is a draw each.
- Use at most four real lights. Prefer emissive materials for things that glow.
- No real-time shadows, no post-processing.
- Make every material your scene needs while it is built (in your scene's
  build), not later. The plumbing compiles them all before the first frame
  (the kit's `warmPrograms`, from the release after 0.161.0), so the first
  frame doesn't stall. A material first shown later compiles inside the frame
  that first draws it, and in a headset that frame is dropped.
- Keep the first download small. Don't add large libraries for small effects.
- Never move the visitor without their input. Unasked motion makes people ill.
  If a scene does move them, set `comfort.intensity` in `world.json` honestly.

## Honesty in `world.json`

The fields under `world` are claims shown to visitors before they arrive. If
your change makes one untrue, update it. These are the values a lobby
understands:

| Field | Values | Notes |
|---|---|---|
| `modes` | `immersive-vr`, `immersive-ar`, `inline-3d`, `2d` | `inline-3d` means it works in an ordinary browser window |
| `comfort.locomotion` | `stationary`, `teleport`, `smooth`, `vehicle` | The template's stepping is `teleport`. Use `smooth` only if the scene slides the visitor |
| `comfort.intensity` | `low`, `medium`, `high` | Heights, speed, flashing and things that jump out raise it |
| `comfort.seated` | `supported`, `required`, `unsupported` | |
| `inputs` | `controllers`, `hands`, `gaze`, `keyboard-mouse`, `touch`, `gamepad` | Only what really works |
| `perf` | `mobile`, `standalone`, `desktop` | The weakest device that runs it well: a phone, a standalone headset, or a computer |
| `category` | `game`, `experience`, `social`, `app`, `site` | What kind of place it is: one, or leave it out. `game`: something to win, beat or finish. `experience`: a place to walk through and look at. `social`: for meeting people. `app`: a tool. `site`: mostly words and pictures. Doors that lead here say it. Pick what a visitor would expect at the door |
| `audience` | `kids`, `general`, `adult` | Who the world is for. `kids`: made for children. `general`: not made for kids. `adult`: NSFW. It is the owner's word, and it must be true: ask them rather than guess, and if what you are building for them is plainly adult, say that it needs `adult`. Never set `kids` or `general` to get a world listed |
| `topics` | Short lowercase words, without `#` (`game`, `art`, `music`) | How people find the world by subject. A few true ones; not a list of every popular word |
| `discovery` | `open` (or left out), `doors` | Where the world may be found. `doors`: only through doors (a door in another world that names it), lists by its own key, a visitor's Saved Doors and history, and its exact address; left out of search, feeds, Cyberspace's halls, starter sets, shops and other people's lists. For a campaign over several sites: the first chapter `open`, each later one `doors`. The owner's to set. It is their wish, which compliant clients keep, not secrecy: the announcement is public, and a world that must keep people out is by invitation |
| `owner` | The owner's own public key, `npub1…` | Beside `world`, not inside it. Lets the site admit the key the owner signs in with, so they can show the world is theirs and make it their home. Only ever a public key: if the owner pastes something starting `nsec`, stop and tell them it is their secret key and must not be put in any file |
| `capabilities` | `webxr`, `spatial-portals`, `rooms`, `home`, `voice`, `avatars` | The six this template's `world.json` says. Removing `rooms` removes the shared room and its buttons. Do that when each visitor sees something different, such as a random level. `home` says this world can be the place its owner starts, and adds **Your doors** beside the way home. `voice`: people can talk there. `avatars`: people appear as they chose to look (NSWP-05), as the kit's Docent. Take one out if you take the thing out. The protocol names more (NSWP-01); claim one only if the world really does it |
| `status` | `live`, `beta`, `maintenance`, `retired` | |
| `items` | `allowed` (or left out), `none`, `play` | What this world does with the things visitors carry (NSWP-17). The owner's to set |
| `stock` | Things' coordinates (`<kind>:<maker>:<name>`) and makers' keys (64 lowercase hex), at most 64 | What this world sells as a shop (NSWP-17, "What a world stocks"), for the share a maker may offer the world a thing was bought in. Its own list, apart from `items_only`; never what the world refuses. The owner's to set. `npm run check` and `npm run sign` refuse a list over 64, a malformed entry, and a stocked item the world refuses. Selling isn't switched on yet |
| `items_only`, `items_refused` | Lists of items' coordinates (`37303:<maker>:<name>`) and makers' keys (64 lowercase hex), at most 64 each | This world's own lists of the items it takes (NSWP-17, "A world's lists"): only these, or every item but these; with both, a refusal beats an allowing; `none` still refuses everything. An `items_only` with nothing usable in it lets no item in. The owner's to set. `npm run check` and `npm run sign` refuse a list over 64, an entry that is neither an item nor a maker, and an `items_offered` item the lists refuse |
 After any change to `world.json` or `home.json`, the owner needs to run
`npm run sign` again; tell them.

- **What a door's place offers (NSWP-01 "What a world offers"; the kit's tiles beside each doorway):** a door shows them from what `npm run doors` noted of that place's own announcement (`doors/index.json`: `modes`, `capabilities`, `items`, and the listings it is entered by as `access`), handed to the page by the build as `site.offered`, as a door's kind of place is. A door never asks the place it leads to, and a door nobody has asked about shows no tiles: nothing known is not nothing offered. The tiles, their order and their words are the kit's (`gate.setOffers(worldOffers(…))`): don't draw or word them here. Pointed at, a tile fills the card over the controls; it is never something to press. This world's own `world.json` says what a world made from the template does (`voice`, `avatars`, `items`): take one out if you take the thing out.
- **What a world offers to put in a visitor's bag (`items_offered` in `world.json`, NSWP-17 "A world putting one thing it offers in the bag"):** items' coordinates (`37303:<maker>:<name>`) or `naddr`s naming items, 60 at most. The build writes them into the manifest (`/.well-known/nswp.json`), which a visitor's sign-in address reads before it adds anything; `npm run check` says when the two differ. They are in the manifest only, never the signed announcement, so changing them needs no new signature. Each shows in the Bag as a thing offered here, and a scene can set one in the world with `ctx.offerItem(thing, item)` (the game scene does, on a crate). One press holds it and puts it in the visitor's bag, by their own sign-in address: an account is asked once to let this world, a guest isn't. Under a client that writes the bag (BitPortal's shell), the client does, as before. The template's `world.json` offers nothing to start with: what a world offers is its own to choose. To offer one, add a line under `world`, such as the dart blaster that NSWP's own worlds offer: `"items_offered": ["37303:546f9f791aba0984777051d93605b66e87ce0dc88fb0053fbe8475eec19aa00c:dart-blaster"]`. The game scene sets the first one on a crate, and sets nothing where nothing is offered.

- **The visitor's main place (NSWP `docs/backlog/the-cyberspace-door.md`):** where their client names one (Cyberspace, under BitPortal), the Travel tab's first row goes there ("Go to Cyberspace"; "You are in …" when this is it), and the kit stands its door near the main entrance, in sight of it, on clear floor and clear of the scene's own doors (`mainDoorTries`), unless one of the scene's doors already leads there. Keep clear floor in view of the main entrance. Nowhere clear: it stands on the least blocked spot, with one `[nswp] The main door:` line in the console. `"mainDoor": false` in `world.json` leaves the door out; the row stays. `"mainDoor": { "at": [x, z] }` stands it there, with `facing` in degrees where it shouldn't face the main entrance, and `"centrepiece": { "at": [x, z], "half": metres }` is what it never stands in front of. It keeps off the notes `home.json` hangs, too.
- **A door that didn't open says why:** the kit's `stayedLine(why)` has the words for each reason, and none where the visitor chose to stay. Don't write your own.
- **One item a visitor followed a link to see (NSWP `protocol/02-doors.md`, "A door to one thing"):** where this world takes it, the kit's `itemInReach` stands it near where they arrive, for them alone. Nothing is bought, signed or held until they press it.
- **Both hands pointing, one thing lit:** in a headset, what is lit is the lead hand's (the one that last pressed, or was clearly moved; the kit's `createLeadHand`), and the other's wherever the lead is on nothing to press: a hand that hangs and points at the floor never keeps the pointer from the one that points. The kit's `createMenuAim` decides it, and may ask `world(hand)` for both hands in one frame: light only what `seen.hand` is on, after `update` (NSWP `docs/backlog/two-hands-one-aim.md`).

- **A comment to the visitor's own agents (from kit 0.181.0; the kit's docs/controls-kit.md, "A comment to their agents"):** "Comment to an agent" stands in every world's menu, under Travel. The visitor points at a spot or draws, says or types a few words, and sends it to their own agents or keeps it in their browser. Your scene is told nothing and has nothing to do. While they draw, the trigger and the pointer are the pen's; a scene that reads the trigger off the gamepad each frame would act on it, so listen for `select` as above. `"comments": false` in `world.json` leaves it out, for a world with comments of its own.

- **Every door in the Travel tab (the kit's `addDoorControls`; NSWP `docs/backlog/doors-03-details-and-travel.md`):** each door this world shows is listed there; chosen, it shows its card (its name, its address) and what its place offers, the same lines as its tiles, and "Travel here" takes it with `go`, the same way pointing at it does: through the visitor's Airlock. Its name and address come from relays when they answer, and otherwise from what `npm run doors` noted. A door in a world never says whether a site vouches for it: the Airlock does, on the way. Don't list doors in Travel any other way.

- **For whoever maintains the template: a change to `src/plumbing/` is recorded in the same pull request** (`node scripts/check.mjs --lock-plumbing`, which rewrites `vendor/plumbing.json`). Otherwise every fresh copy's `npm run check` says "src/plumbing/ differs from the template" about files its owner never touched, and a newcomer thinks they broke something. Found on 2026-11-21 by a fresh agent following NSWP's `docs/start.md`, after two pull requests changed `boot.ts` and `site.d.ts` without re-recording.
