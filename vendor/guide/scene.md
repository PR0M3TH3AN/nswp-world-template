# Your own scene, and its controls

Building with Three.js in `src/scene.ts` and `src/scenes/`: what `ctx` gives you, the controls every world has, WebAssembly and music. Part of the template's [README](../../README.md); `npm run update`
keeps this page current, so write your own notes elsewhere.

## Your own scene (`src/scene.ts`)

`src/scene.ts` is one line that picks a scene. Two come with the template:

- `src/scenes/home.ts` draws `home.json`.
- `src/scenes/game.ts` is a small game, as an example of something that isn't
  a home, with a menu of its own drawn by the kit (see "Games" below).

A scene is one function. It is handed the Three.js scene, camera and
renderer, adds what it likes, and may return an `update(t, dt)` to run every
frame:

```ts
export async function buildScene(ctx) {
  ctx.scene.add(myThing);
  ctx.addPortal({ url: "https://another-world.example/" }, { label: "Next door", position: [0, 0, -6] });
  return { update(t, dt) { myThing.rotation.y = t; } };
}
```

Visitors move with W, A, S, D (the left and right arrows turn them), or by pointing at the floor and clicking,
tapping, or pulling the trigger to step there. Pointing at a thing is not pointing at the floor behind it: the
ring on the floor shows only where nothing shown and solid stands in the way (the kit's `floorIsClear`, which
tries each thing by its box, so the floor right round a figure or a small thing may not take the ring).
See-through things and glow walls are never in the way. A scene says where they may not
stand by returning `canStand(x, z)`, and makes a bench or a model of its own
solid with `ctx.solid(footprint)`. A seat said with `ctx.seat(seat)` can
be sat on: a press on it, or "Sit down" on the bar near it, walks them there
and seats them, and "Stand up" or any walk stands them again. That walk goes
round a seat by the end that crosses no doorway, and never takes them through a
door on the way. A kit bench is
one line, `ctx.bench([x, 0, z], { facing, length, builder })`: drawn, solid,
and a seat for one person every 0.6 m. The example game's benches are made
that way, and a home's benches, tables, lamps, plants and plinths are solid
by themselves.
A character that talks is one line too: `ctx.talk({ who, name,
conversation })`. A press on it (a click, a tap, the trigger) opens its
conversation in a panel beside it, and walking away ends it; what was said is
kept in the visitor's saves, so it can greet them as someone it has met.
Write the conversation as data, checked by `checkConversation` from
`nswp-sdk/dialogue`; give it a Docent as `face` and its eye speaks each line.
See RULES.md, "A character that talks".
To ask a visitor for words of their own, `const name = await ctx.ask({ title:
"Name your boat", maxLength: 40 })`. In a headset the kit's keyboard comes up,
drawn in front of them; on a flat screen it is a box on the page. You get the
words, or `null` where they changed their mind. See RULES.md, "Asking for
words".
Where the place ends, `ctx.glowWalls({ segments, runs, color, height })`
stands a wall of light rising from the floor and fading to nothing, with
traces running along it: light only, never in the way of a press, and still
for a visitor with Motion off. A hall of doors stands its own with
`walls: true`.
Where the room's others are: `ctx.presence.heads()` gives `{ id, at, yaw,
headset }` for each other member, where their head is in the world (x, height,
z), where it faces (`yaw`, radians, 0 along -z; forward on the floor is
`[-Math.sin(yaw), -Math.cos(yaw)]`) and whether they are in a headset, under an
id of the page's own (`m1`, `m2`, ...), never their key or name. Empty out of a
room. For NPCs and bodies that keep room from live players, and out of a
headset visitor's view: ask it each frame.

Values of your world's own, said to the room: `ctx.say("<world>:<word>",
value)` tells everyone in the room, and anyone who joins later, the latest
value (JSON, 4096 bytes at most; `null` to stop), and `ctx.heard(name, (who,
value) => …)` hears each member's, `null` when they stop or leave. At most one
a second per name, over the room's own connections, never a relay. A value is
someone's say, not a fact: check it before your world acts on it.
A click while they are walking adds to the path from where the last click
ended, so a path is clicked out as it is walked, and the view turns to face
the way they are going. Two clicks close together are a run straight there.

Each door's light is the colour of its own picture, once the picture has
come, so a door to a green world glows green. To light every door in your
home's own colour instead, put `"doorGlow": "accent"` in `world.json`.

The door to the visitor's main place (Cyberspace, for someone BitPortal
brought) is drawn as no other door: taller, a warm neon frame, and
hyperspace inside, so walking round it turns the tunnel. The kit knows it by
its address, so there is nothing to set, and it keeps its own colours.

Where your scene has no door there, the kit stands one for them: near the
main entrance and in sight of it, on clear floor, clear of your own doors.
It is also the first row of the Travel tab ("Go to Cyberspace"), in every
world. Keep a little clear floor in view of the main entrance; if nothing
near is clear, the door stands on the least blocked spot and the console
says where. Three settings in `world.json` change that:

- `"mainDoor": { "at": [3, -2] }` stands it exactly there, in metres. Add
  `"facing": 90` if it shouldn't face the main entrance.
- `"centrepiece": { "at": [0, -6], "half": 2 }` says what your world is about:
  where its middle is, and half its width. The door never stands in front of it.
- `"mainDoor": false` leaves the door out.

**Someone sent to see one item.** A link to your world can name an item. If
your world takes it, it stands on a plinth near where that visitor arrives,
for them alone, with a card saying what it is. Standing there buys nothing
and holds nothing: they press it to take it. There is nothing to write.

A door is gone through by a press only from within ten feet; a press on one
further off walks them towards it. With something in hand that does
something, a quick click (or that hand's trigger) is the thing's, and never
also a door's; a tap on a touch screen never is. That order is the kit's
(`pressOf` in `@nswp/core`), the same in every world and every engine, so a
scene that takes presses of its own asks it rather than keeping an order of
its own.

**Keeping a visitor's progress.** If your scene has something to remember
(a score, how far someone got, what they built), keep it as a save:

```ts
import { worldSaves } from "nswp-sdk/three";

const saves = worldSaves();
const last = await saves.load();                   // { data, at, from } or null
await saves.save(JSON.stringify({ level: 3 }));    // text of your own, 32 KB at most
```

It is kept on their device at once. For a visitor who is signed in at your
world it is also kept with their account, encrypted so that only they can
read it, and is there on their next device. Your world can read its own
saves and nobody else's. (Their sign-in has to support saves for the account
part; until it does, a save stays on the device, and your code is the same.)

Save as often as you like. The first save goes to their account at once, then
the newest one at most every five minutes, and again as they leave. The answer
says where it is: `kept` is `"account"`, `"device"` or `"nowhere"`, and
`later: true` beside `"device"` means it goes to their account by itself. For a
Save button the visitor presses, send it at once:

```ts
await saves.save(text, undefined, { now: true });
```

## The controls

Your world's buttons come from the NSWP controls kit, so they look and work
the same as in every other world built this way.

- **On a flat screen** it is a HUD: your world's name in one corner, a row of
  arch-shaped keys along the bottom for the things always at hand (keys 1 to 6
  press them), and a Menu with everything else.
- **In a headset** it is a console. Raise your left wrist in front of you and
  it appears above it; or select the small Menu button low in front of you.
- **A Display section** lets each visitor change its colours. It starts from your
  home's accent colour.

A scene adds its own buttons with `ctx.controls.add({ id, label, icon, act })`
and they appear in both. A scene with an interface of its own can turn the
controls down to one small mark in a corner (`"quiet"`), as the example game
does, or set that for the whole world in `world.json`.

**Wrist editing.** A scene with a world menu workspace can return
`editorPalette: () => "tools"` from `buildScene`, using its own workspace tab
ID. While that tab is open, a trigger can grab a slider and the hand can move
along its axis. Use `ctx.editingBlocked?.(true)` and
`ctx.editorRayBlocked?.(slot)` to keep editing beside the palette. The
visitor menu, keyboard and crossings still take priority.

**Local performance.** The scene and **View → Performance monitor** share
`ctx.monitor`. A scene can supply its own detail counts through
`ctx.monitor.options.detail` when the meter is available. The display pauses
for the visitor menu and stays out of photos and door previews.

**Your style on the controls.** `"ui"` in `world.json` draws them in your
world's style: `{ "hud": "restyled", "skin": { "accent": "#ff9f1c",
"corners": "square", "type": "mono", "icons": "bold", "bar": "top" } }`.
`"hud": "own"` leaves only the mark, for a scene that draws its own HUD; it
must say what a player can do (`ctx.controls.means`), or the bar stays. The
mark, the M key and the summons always bring the console back, and a button
of yours can too: `ctx.controls.openMenu()`. A menu of your own goes
behind your world's tile beside BitPortal's arch (below). **Games:** a game
with a menu of its own follows the kit's
[game interface standard](https://github.com/PR0M3TH3AN/Nostr-Spatial-Web-Protocol--NSWP-/blob/main/docs/world-owned-interface.md):
a button of the game's may point the player to the arch, but only the arch
opens BitPortal's controls, and the arch is a toggle: while those are open,
the game's own mark is in the arch's spot and goes back to the game. A
game's save screen may carry a Sign in press that opens the kit's sign-in.
Colours too faint to read are
lifted, and `npm run check` says which. A visitor can choose to see every
world in BitPortal's own look instead.

## WebAssembly: one line, off unless your world needs it

A world's page runs only the scripts it shipped. If your world uses an engine
shipped as WebAssembly (Godot, a voice engine, a physics engine), add one line
to `world.json`, beside `world`:

```json
"webassembly": true
```

The build then lets your page run WebAssembly (`'wasm-unsafe-eval'` in its
`script-src`, in `dist/vercel.json` and `dist/_headers`), and nothing else
changes. It is your site's own setting, not part of what you sign and
announce. Left out, or `false`, it is off.

It is off by default as one more layer of defence. WebAssembly runs in the
browser's same sandbox as your page's scripts, so turning it on opens no new
way into a visitor's machine. But it lets your page compile code at runtime
from bytes it fetched, beyond the files you shipped, and most worlds never
need that. Whether yours does is your choice. `npm run check` says which way it
is, and stops if the line isn't `true` or `false`, or if the rules in `dist/`
don't match it. A string run as code (`'unsafe-eval'`) is never allowed,
whatever you set.

## Music: a choir that sings a work of the archive

The kit's choir sings any work of the Thesaurus Musicae Sacrae
(music.theologyinsights.org), each singer's own part made on the visitor's
device from the score (NSWP-18). Three steps:

1. Bring the work in, by its id on the archive (`work.html?id=…`):

   ```sh
   node vendor/nswp/nswp-cli.js music add hymns-doxology-old-hundredth
   ```

   It copies the work's files into `music/<work>/`, with the soundfonts
   its instruments name. Each file is pinned by its hash in
   `music/<work>/fetched.json`, and its performance is read back by the
   kit. It fetches from the archive once, on your machine. A visitor
   never fetches from anywhere but your site.
2. Name the works your world performs in `world.json`, beside `world`, and
   turn WebAssembly on (the music engine is WebAssembly):

   ```json
   "music": ["hymns-doxology-old-hundredth"],
   "webassembly": true
   ```

3. `npm run build`. Your site then serves the kit's music engine at
   `music/kit/`, and each work beside it:
   - the engine is the archive's render library, the Chimera notes engine
     and FluidSynth, each with its licence and a `provenance.json` of every
     file's source and hash;
   - in your scene, `makeSingerParts({ library: "/music/kit/render/renderer.js",
     engineBase: "/music/kit/engine/", workBase: "/music/<work>/" }, onPart)`
     from `nswp-sdk/music` makes the parts. Until a singer's part is made, a
     stand-in voice sings it, and one voice of each section is made first.
   - a jukebox (`Jukebox` from `nswp-sdk/music`) plays the works for
     everyone in the room, each the next one somebody asked for; hand it
     the room with `juke.setChannel(ctx.jukeboxChannel())`, again whenever
     that gives a different object (null out of a room).

A world that names no music serves none of it. `npm run check` stops if a
work named isn't brought in or a file isn't the one pinned, and warns if
WebAssembly is off (then only the stand-in voices sing).
