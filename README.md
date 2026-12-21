# NSWP world template

A starting point for a place of your own on the spatial web: a WebXR world
that runs in a headset or an ordinary browser, on a site you control.

It follows the Nostr Spatial Web Protocol (NSWP), an open way for
independently hosted worlds to link to each other. Nobody runs the network.
You publish your world from your own address with your own key, and portals
take visitors from one world to the next.

The protocol's plumbing is already done here. What's left is the part worth
doing: deciding what your world is.

To see it before you copy it: <https://starter.bitblocks.network/> is this
template, deployed without a single change.

## Try it

You need [Node.js](https://nodejs.org) 22 or newer.

```bash
npm install
```

```bash
npm run dev
```

Open the address it prints. Click the view once and the mouse looks round:
walk with W, A, S, D, and walk into a doorway to go through it. Escape brings
up the menu, where **Moving** has the casual way too (click where you want to
stand, drag to look). On a phone, tap where you want to stand. Add
`?xr=emulate` to the address to try VR with a pretend headset.

### On your own phone and headset, before it is online

`npm run dev` answers this computer only, over plain http, where no other
device could sign in, use the microphone or enter VR. To try your world on
your own phone or headset first, build it (`npm run build`), then serve its
`dist/` on your network over https with the kit's local server, from a
checkout of the kit's repository
([Nostr-Spatial-Web-Protocol--NSWP-](https://github.com/PR0M3TH3AN/Nostr-Spatial-Web-Protocol--NSWP-)):

```bash
npm run serve:local -- --lan --https --site ../my-world/dist
```

It serves your world under the content rules its own build wrote, at one
https address that every device on your network uses. Its first run makes a
certificate on your computer, whose fingerprint each device asks you to
check once. Its
[`docs/local-server.md`](https://github.com/PR0M3TH3AN/Nostr-Spatial-Web-Protocol--NSWP-/blob/main/docs/local-server.md)
("Your own world, on your phone and headset") says the rest.

## Make it yours

Three files hold everything that is yours. The world rebuilds as you save.

| File | What it is | Change it to |
|---|---|---|
| `home.json` | The room you start with: its colours, furniture and portals | Rearrange your home without writing code |
| `src/scene.ts` and `src/scenes/` | The scene itself, in Three.js | Build anything: a game, a gallery, a landscape |
| `world.json` | The facts about your world: its name, its address, where visitors arrive | Say what your world is and where it lives |

### The home (`home.json`)

The starting scene draws whatever `home.json` describes. Each item has a
`type`, a `position` in metres from the middle of the room (`[right, up,
towards you]`), and optionally a `rotation` in degrees.

| Type | What it needs in `args` |
|---|---|
| `portal` | An https address, or a world's Nostr coordinate (`37300:<key>:<name>`). An optional second value is the sign's text |
| `note` | The text to show |
| `frame` | The file name of a picture you put in the `pictures/` folder, such as `"tidewater.jpg"`. JPEG, PNG or WebP, 1 MB at most |
| `plant`, `lamp`, `bench`, `table`, `plinth` | Nothing. Each is solid, and a bench seats two |

`access` is the rule this home states for the rooms held in it, for any
renderer that reads it: `open` (anyone), `invite`, `list`, `follows` (people you
follow) or `ticket`. It is signed with the layout. Nothing in the kit acts on it
yet, so leave it as it is unless you mean one of the others.

`room.template` is `hall` (three walls, with no ceiling) or `open` (the open
grid). `room.color` is the ground's colour and `room.accent` is the colour of
its light: the grid, the edges of things, anything that glows. The home is
drawn as a dark ground ruled with light under a night sky, with modelled
walls and furniture of dark metal.

The menu takes `room.accent` too. Inside BitPortal, or any client that draws
the menu over your world, the client's own bar and menu are drawn in it as
well (NSWP-02, "A client that keeps the screen"). Pick an accent that reads on
dark glass; a client lightens one that doesn't. The visitor's own choice of
colours, made in their client, still wins.
[`RULES.md`](RULES.md) has the room's measurements and how each item sits.

A portal is an arched doorway with a sign above it. The sign's second line is
always the address it leads to. Walk into it or press it to go through. If
the door doesn't open (the visitor's browser said no, or never answered),
they are put a step back out of it and told so, and the door works again.

A doorway looks into the world it leads to: a 360° picture of that world,
seen through the arch, which turns as you walk past. The two doors the
template starts with have theirs. For a door you add, fetch its picture:

```bash
npm run doors
```

It asks your relays for each door's announcement, fetches the picture the
world announced, checks it against the hash in that announcement, and keeps
it in `doors/`. The next build ships it from your own site, so a visitor's
browser asks nobody else for it, and a world you link to learns nothing
until someone goes there. A world that announced no picture keeps a field of
light in its doorway. The same command notes what kind of place each world
says it is, and the door's sign says it under the name: "A game at
example.com". Run it again when a world you link to has a new look.
A portal your own code adds (`ctx.addPortal`) is named on the command line:
`npm run doors -- 37300:<key>:<name>`.

In a browser that takes doors itself (BitBrowser), its Airlock can show a page about where a door leads: the door's
name, its picture, and for a door from a hall the world's own one-line summary. Your world hands it that with nothing
added: the same picture `npm run doors` kept, by its hash. The browser shows it as what your world says of the place,
and as the place's own words only where its own site vouches for the key that signed its announcement.

### Doors say what people thought

A door's sign can say what the people your visitor follows thought of where it leads: "★ 4.5 from 3". You add
nothing. It shows for a visitor who is signed in: their own rating, and the ratings of people they follow once they
have let your world see who that is. Run `npm run doors` again so each door's address is noted; a door without one
shows no rating.

### People look as they chose

In your world's room, everyone is the kit's **Docent**, a robot in their own look: its colours and finish, what is on
its head, and what its eye and chest show. You add nothing. To fit everyone's colours to your world, return
`figureStyle: { palette: [...] }` from your scene ([`RULES.md`](RULES.md), "Other people"). A visitor changes their
look in their own client, never in your world: the menu's "Change how you look" takes them there, and BitPortal shows
"Your look" over every world opened from it. A look they change while they are here, their client saying so after your world
came up, is worn at once, and everyone in your world's room sees the new one: you add nothing for that either.
The Docent's file comes with the kit and your build serves it from your own site (`docent/kit/`): upload the whole of
`dist/`, or other visitors are drawn as plain stand-ins. `npm run check` fails if it is missing.

### People can follow and write to each other

A person's card in your world's room has **Follow** and **Write to them, privately** on it, for someone who came by
name, when your visitor is signed in. The menu has **Following** and **Messages** tabs too. You add nothing: it comes
with the room. They are the visitor's own Nostr follow list and private messages. The first time in your world,
their sign-in address asks them whether your world may see to each. Your code is never handed a key or a message.

### Things people carry

A visitor has a bag: the items they have, which are theirs and go with them from world to world. They work in your
world unless you turn them off, in `world.json`:

```json
"world": { "items": "none" }
```

- **Left out, or `"allowed"`:** a visitor can take one thing in hand, and everyone in the room sees it.
- **`"none"`:** nothing carried is drawn in your world, and no file of anyone's is fetched for it. The menu's
  **Bag** tab still lets a signed-in visitor look through what they have, and doors to your world say "No items
  here".
- **`"play"`:** the same today. It says items are part of the game here, and a door to your world warns people
  before they come in.

You can also say which items your world takes, beside `"items"`:

```json
"world": { "items_refused": ["37303:<maker's key>:<item's name>"], "items_only": ["<a maker's key>"] }
```

- **`"items_only"`:** only the items, or every item of the makers, it names work here.
- **`"items_refused"`:** every item works here but those it names.
- **Both:** a refusal beats an allowing. `"none"` still refuses everything.

An item your world refuses isn't drawn on anyone and does nothing; its holder sees "Not allowed here" on it in the Bag,
and it stays in their bag. Doors to your world say "Only some items here". Each list names at most 64 entries, each an
item's coordinate or a maker's 64-hex key. `npm run check` and `npm run sign` refuse anything else, and refuse a world
that offers (`items_offered`) something it refuses.

**What your world stocks, as a shop.** Once things can be bought from their makers through BitPortal, a maker may
offer a share of each sale to the world the buyer was standing in. Your world is paid that share only for what it
stocks, a list of its own beside the others:

```json
"world": { "stock": ["37303:<maker's key>:<item's name>", "<a maker's key>"] }
```

Each entry is a thing's coordinate or a maker's key (everything they sell), at most 64. It is signed in your
announcement, so sign and announce again after changing it. It is apart from `"items_only"`: a world that takes every
item can still stock a few. It never stocks what your world refuses, and `npm run check` and `npm run sign` refuse a
list that tries. **Nothing is sold yet:** selling isn't switched on, so the list says what your shelves are and pays
nothing until it is.

Each person who sees a held item fetches it from wherever its maker keeps it, checks it is the file its maker
signed, and counts it against a size limit. One that fails is drawn as a plain block of the right size. Your world
can't change anyone's bag, and a visitor can turn every item off for themselves in the Bag tab. Sign and announce
again after changing this, so doors elsewhere say the same.

**Some items do something:** a toy blaster that sends out foam darts. In a world that hasn't turned items off:

- **An item's own code runs only for the person carrying it,** shut in a locked box: a page of its own
  (`item-box.html`, which the build writes) that can reach nothing. It is never run in your page.
- **What it sends out sticks to anything solid in your scene.** You change nothing: your walls and benches are
  ordinary meshes, and nothing of yours has to be an item.
- **A person is reached only if their own device says so.** With no rule of your own, it takes from their health
  (five, back by itself). A visitor can mute one person's items from that person's card.
- **Fire and Reload** are on the bar, on the mouse and R at a desk. In a headset, Fire is the trigger and Reload is B or Y on the hand that holds it, and a tag over that hand says so when it is taken up and while the thumb rests on B or Y.
- **The other hand takes it.** In a headset, the free hand's grip (with bare hands, its pinch) pressed on what the other holds takes it into that hand; the trigger, B or Y and the tag follow, and others in the room see it in that hand. At a desk and on a phone, "Swap hands" in the Bag tab draws it on the left, and the lines said over the view move to the right, clear of it.
- **A thing of your world's own, held as a Bag item is:** `ctx.hold(thing, how, { use: "Fire", second: "Reload", onSecond, onSide })`, with `how` from `howHeld({ size, colliders: [], carry: "aimed", muzzle })` (its origin at its foot, as an item's). It gets all of the above: in the hand by its grip, the other hand takes it, the tag, and B or Y as `onSecond` with the menu on the free hand. The trigger stays yours. At a desk and on a phone you still draw it, on the side `onSide` says. `release()` on what it gives lets it go. At a desk and on a phone it is drawn over the world, so a wall never cuts into it; in a headset it is true to depth. For a held thing your scene draws itself, `drawnOver(thing, true)` from `nswp-sdk/three` does the same. Only the hand, with none of the rest: `holdInHand(thing, palm, how, side, points)` from `nswp-sdk/three`, with `palm` from `heldModelOn(grip)?.palm`.

The locked box needs your host to serve `item-box.html` under its own rules and without your site's. The build
writes that for Vercel (`vercel.json`) and Cloudflare Pages (`_headers`). On a host that can't, the box doesn't
start: items are then shapes in your world, and nothing else is affected.

### Making an item of your own

An item is a signed description that points at its files: a model, and optionally sounds and a small script. The
kit's guide, [making an item](https://github.com/PR0M3TH3AN/Nostr-Spatial-Web-Protocol--NSWP-/blob/main/docs/making-an-item.md),
goes from a model file to a description with `node vendor/nswp/nswp-cli.js make-item`.

**Its files live in `items/`, and your world serves them.** Give `make-item` your world's own address with `/items/`
after it, and `items` as the folder:

```bash
node vendor/nswp/nswp-cli.js make-item lantern.glb --title Lantern --host https://<your world's address>/items/ --files items --out lantern.item.json
```

It copies the model into `items/`, named by its hash. `npm run build` puts every file there in `dist/items/`, and the
header files it writes send them open to every site (`Access-Control-Allow-Origin: *`), since any world may draw your
item. `npm run check` fails if an item made here (`*.item.json`, or `signed/items/`) names a file at your world's
address that isn't in `dist/`, so a file that would answer 404 is found before the item is published. Then:

1. **Try it, before anyone else can see it.** With `npm run dev` running:

   ```bash
   npm run try-item -- lantern.item.json
   ```

   It checks the description as a reader will, and says each word that stops it, and why. Then it copies the files it
   names into `try/`, each checked against its SHA-256 (from `items/`; `--files <folder>` names another). Your world's Bag shows it as "Try: …", seen only by you, and one
   press holds it. It works only on this machine, it is never put in a bag or shown to anyone else in the room, and
   `npm run build` leaves `try/` out. `npm run try-item -- --clear` tries nothing.

   - **See it in hand without a browser:** `npm run look -- --hold lantern` (its `d`) writes `look.png` with it held.
   - **Try giving it away before it is published:** if `items_offered` in `world.json` names a coordinate whose last
     part is its `d` (`37303:<key>:lantern`, step 4), the tried item stands in for it on this machine. A press on the
     thing that offers it holds the tried one, and `try-item` says so. Nothing is put in a bag.

2. **Sign it**, once it is right:

   ```bash
   npm run sign-item -- lantern.item.json
   ```

   It signs with this world's own key (the one `npm run sign` uses), or with another key of yours given as
   `--key-file <file>`. It writes `signed/items/<name>.event.json`, and says the item's address (`naddr1…`), which is
   what a visitor's Bag takes. It needs no network and publishes nothing.

   **The key is who made it, everywhere.** Every item signed with one key reads as one maker's, in every world and
   every bag: signed with this world's key, it reads as made by this world. A world that refuses a maker refuses all
   of that maker's items. That can't be changed later, so keep a key of its own for items if they aren't the world's.

3. **Publishing it is yours to do, by hand.** `node vendor/nswp/nswp-cli.js publish signed/items/<name>.event.json`
   sends it to public relays, for good. Its files must be online at the addresses it names first: build, upload
   `dist/` with the rest of your world, and open one of them in a browser (`https://<your world's address>/items/<hash>.glb`)
   before you publish.
4. **Give it away in your world,** if you want visitors to take it from here. Two lines: its coordinate (what
   `sign-item` printed, `37303:<key>:<name>`, or its `naddr1…`) in `items_offered` under `world` in `world.json`, and,
   in your scene, the thing it stands on:

   ```json
   "items_offered": ["37303:<key>:lantern"]
   ```

   ```ts
   ctx.offerItem(stand, "37303:<key>:lantern");
   ```

   A press on that thing puts it in the visitor's hand and their bag at once, and the Bag lists it as offered here.
   `items_offered` goes in the manifest the build writes, not the signed announcement, so changing it needs no new
   signature: build and upload. The game scene does it on a crate (`src/scenes/game.ts`).

### Your own scene (`src/scene.ts`)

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
says where. To leave it out, put `"mainDoor": false` in `world.json`.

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

### The controls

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

### Keeping the kit up to date

Your world carries its own copy of the kit, so nobody else can change what
runs in it. To see whether a newer one is out:

```bash
npm run update -- --check
```

To take it in:

```bash
npm run update
```

It replaces what the template owns (`RULES.md`, `vendor/`, `src/plumbing/`,
`scripts/`). If you change one of those files, mark the change with a comment
line starting `// world:` anywhere in that file: the update then keeps your
changes to it, merged with the template's newest, and a file of your own
there with such a line is kept as it is. It tells you which files it kept.
Where it can't merge them, because the template changed the same lines, it
stops and changes nothing. A file changed without a `// world:` line is
replaced. Of yours:

- `package.json`: the tools the template needs are brought up to its versions,
  and a command the template has that yours lacks is added. A command you have
  is never changed.
- This README, `CLAUDE.md`, `src/index.html` and `items/README.md` are replaced
  only while each is still the template's own, word for word. One you changed
  is yours: it is left, and the update says where the template's newest is.
- `.gitignore`: lines the template's has and yours doesn't are added at its end.
  None of yours is taken away.

It ends by saying what to do next, in this order: `npm install` (where the
tools changed), `npm run check`, look at your world, and **commit what it
changed**, with the command to type: the update leaves its changes staged and
not committed. Then build and upload as usual. Where `RULES.md` has new or
changed rules, it names them: read those before you go on.

Until you commit, a second `npm run update` knows the first one's changes as
its own and goes on over them. Anything else changed in what the template owns
stops it, and it says how to commit or put back each file.

Your world can be a folder of a bigger repository (`worlds/playground`, say):
run `npm run update` in that folder, and it takes the template's files into
the folder and stages them there. Keep one world to a repository, though.
Which update a world last took is kept in the repository's own git settings,
which every folder in it shares, so with two worlds each update would read the
other's uncommitted changes as yours and stop. Commit one world's update
before you run the other's. GitHub runs the weekly job below only from the
repository's top, so in a folder you run the update yourself.

For a script, `node scripts/update.mjs --check --exit-code` exits 10 where
there is something to take in, and 0 where there is not. `npm run update --
--check` always exits 0, as npm would wrap any other exit in an error.

On GitHub, a job does this for you once a week and opens a pull request when
there is something newer (`.github/workflows/update-kit.yml`). You read it
and merge it, or don't. Turn on "Allow GitHub Actions to create and approve
pull requests" in the repository's Actions settings to let it.

A world on an older kit still works: it only misses what was added since.
Signing in, a visitor's look and the Airlock are never in your world, so
those are always current.

### Seeing it without a browser

```bash
npm run look
```

writes `look.png`, the view from where visitors arrive (it needs Google Chrome
installed). `npm run look -- --around` writes one picture each way, and
`npm run look -- --hold <name>` holds an item `npm run try-item` is trying. It is for
an AI assistant that can't open a browser, and for a quick check of your own.

## Three rules

Whatever you build, keep these. `npm run check` looks for all three.

1. **Anything that takes a visitor to another site is a portal.** A portal
   sends them through their own Airlock, a plain page that shows the real
   address and waits for them to agree. Never navigate away yourself.
2. **Never ask a visitor for a password, a key or a sign-in.** A world doesn't
   need them. A place that asks looks exactly like a phishing page.
   Your visitors can still sign in from inside your world: the menu has
   "Sign in" under "You", with the address it leads to and nothing for you
   to write. It opens a window at their own sign-in address, which asks
   them there, and they never leave your world. A visitor whose client
   names no sign-in address sees "You are a guest here. Sign in" in its
   place, which takes them to their own client and brings them back. That
   row is all a world does about signing in.
3. **Load no code from another site.** Keep every script in this folder, so
   nothing foreign can read how a visitor arrived.

## Put it online

Your world is a folder of plain files, for a static host. Choose the host and
the address before anything else: the address goes into the world's picture
and its signed notes, so changing it later means taking the picture and
signing again, and making and signing again every item made here: their files
are named at the address too. `npm run check` fails on an item whose file is
kept in `items/` and named at an address that isn't this world's.

1. **Choose where it will live, and say so.** Your world needs an address of
   its own, a whole https site such as `https://my-world.pages.dev/` (a free
   subdomain from a host will do). On a path under someone else's address
   (`https://name.github.io/my-world/`) it can't be verified, and a client that
   shows only verified worlds never shows it. Which hosts work, and how, is in
   "Hosting notes" below. Then set `url` in `world.json` to that address, and
   give it a name of its own in `d` and `title`. Until it is online,
   `npm run check` says the address doesn't answer yet, which is expected.
2. **Make a key.** This is what proves the world is yours. It is saved outside
   this folder. Back it up: it can't be recovered.
   ```bash
   npm run keygen
   ```
3. **Take its picture.** A 360° view from where visitors arrive, which doors
   to your world show. A world must have one (it needs Google Chrome):
   ```bash
   npm run preview
   ```
4. **Sign and build.**
   ```bash
   npm run sign
   ```
   ```bash
   npm run check
   ```
5. **Upload the `dist/` folder** to your host.
6. **Check the live site.**
   ```bash
   npm run check:live -- https://your-world.example/
   ```
7. **Announce it,** so lobbies and other worlds can find it. The first command
   shows what would be sent. The second sends it, publicly and for good.
   ```bash
   npm run announce
   ```
   ```bash
   npm run announce -- --yes
   ```

After changing `world.json` or `home.json` later, sign, build, upload and
announce again.

### A picture of your world

Doors that lead to your world show a view of it, and a world must have one:
`npm run sign` won't sign without it. This takes a 360° picture from where
visitors arrive (it needs Google Chrome installed):

```bash
npm run preview
```

It also saves a small, soft copy of the same picture (256 × 128, a few KB),
which every door in a hall of doors shows, clear, while the full one loads
(or instead of it, where a hall never sharpens). A world whose picture was taken before this can make
its soft copy without retaking the picture:

```bash
npm run preview -- --soft-only
```

Then sign, build, upload and announce again, because the pictures' hashes are
part of the announcement. After changing what the scene looks like, run
`npm run preview` again, then sign: `npm run check` can tell that the pictures
match their hashes, and says when the soft one is missing, not that they still
show your world.

### Tips

A visitor can tip your world, once the sign-in address can pay. Name where tips
go, a lightning address, under `world` in `world.json`:

```json
"tip": "you@your-wallet.example"
```

The build puts it in your manifest, and a visitor's sign-in address reads it
from there, shows them who it is for, and pays at their press. **Not yet:** the
kit's half is done, and BitLogin's half is built and not yet live, so no visitor
can pay a tip today. The line does nothing harmful meanwhile, and nothing else
of yours has to change when it opens.

### Hosting notes

**What you give the host is `dist/` itself, as the site's root,** after
`npm run build`: never the world's folder, whose source a host would build its
own way. The header files are inside it (`dist/vercel.json`, `dist/_headers`),
and a host reads them only from the root of what it is given. `npm run build`
and `npm run check` empty `dist/` first, so anything a host's own tool keeps in
`dist/` (a link to its project, say) is gone at the next build. How to upload
is each host's own; what each needs of that folder:

- **Cloudflare Pages, Netlify:** upload `dist/`. Connected to the repository
  instead, set the build command to `npm run build` and the folder it
  publishes to `dist`.
- **Vercel:** send it only the built site, so Vercel builds nothing and bills
  no build minutes. Build it here, then from `dist/`:

  ```sh
  cd dist && vercel link && vercel build --prod && vercel deploy --prebuilt --prod
  ```

  `vercel build` lays `dist/` out as Vercel's Build Output on your machine,
  turning `dist/vercel.json` into the headers it sends; only that output is
  uploaded. Set the project's Framework Preset to "Other", with no build or
  install command, as for any folder of plain files. Link again after each
  build: `npm run build` empties `dist/`, its link with it. A project built
  from the world's repository instead (its root) never sees
  `dist/vercel.json`, and the headers aren't sent.
- **GitHub Pages:** the folder it publishes is `dist/`, as below.

| Host | Works as it is |
|---|---|
| Cloudflare Pages, Netlify, Vercel | Yes: each reads the header files the build writes. |
| GitHub Pages | Only at an address of its own: the site of a repository named `<owner>.github.io`, or any Pages site on a custom domain. A project site at `<owner>.github.io/<repo>/` is a path, and can't be verified. Published from a branch, it needs the empty `dist/.nojekyll` the build writes (without it GitHub's Jekyll leaves out `.well-known/`); published by GitHub Actions, the upload step (`actions/upload-pages-artifact`) needs `include-hidden-files: true` for the same folder. It reads neither header file: your page goes without its content rules, and an item's own code can't start, so items are only shapes there. |

Your site must serve `/.well-known/nswp.json` to other sites, which means
sending the header `Access-Control-Allow-Origin: *` for that file and for
`/previews/` and `/pictures/`. The build writes this in two forms:

- `dist/vercel.json`, read by Vercel.
- `dist/_headers`, read by Netlify and Cloudflare Pages.

GitHub Pages sends that header for every file already. On any other host, set
it yourself. `npm run check:live` tells you if it is missing.

The same two files tell your host to send `Cache-Control: no-cache` for your
page and scripts, so a browser asks for the latest each time and an update
reaches everyone on their next load. A world owes its visitors that
([NSWP-09](https://github.com/PR0M3TH3AN/Nostr-Spatial-Web-Protocol--NSWP-/blob/main/protocol/09-what-a-world-owes.md)).
GitHub Pages lets nobody set it and keeps a page for ten minutes: an update
there takes that long to reach people. `npm run check:live` says what your
host is sending. A visitor whose page was already open is told by the menu
when your world has been updated, and you never need to clear anything of
theirs.

### Moving your world to a new address

A browser keeps what your world stores by its address: a visitor's settings,
a guest's saves, your own world's keys. At a new address they would start
with none of it. To move, put the new address in `world.json`'s
`world.url`, and the old one beside it:

```json
"moved": { "from": ["https://your-old-address.example"] }
```

Then serve the same `dist/` at both addresses: the old one must serve your
site, not send visitors on by the host's own settings. The first time a
visitor opens the old address, it hands what it keeps to the new one, in
their own browser, in three quick loads of a blank page. After that it only
sends on, with the rest of the address kept. Nothing is written over what
the new address already keeps, and nothing is sent to any server. A
visitor's own music and pictures are their own files, far too big to hand
over: the new address says once that they choose them again.
([NSWP-02](https://github.com/PR0M3TH3AN/Nostr-Spatial-Web-Protocol--NSWP-/blob/main/protocol/02-doors.md),
"A world that moves".)

### WebAssembly: one line, off unless your world needs it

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

### Music: a choir that sings a work of the archive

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

## Working on it from inside it

**It moves the way people expect.** A visitor with a mouse starts in intense,
the way games move: the mouse looks, W A S D walk, Shift runs, F or a click
uses, a doorway is walked into, and Escape is the menu. Casual is in the menu,
under Moving: click where you want to stand and drag to look round. On a phone
a tap walks there. A headset has the same two, as walking smoothly, which a
visitor gets, and stepping: the first time, the menu says so, with one press
for steps instead. Fullscreen is in the menu too. Running and jumping work
whichever way a visitor moves: Shift or two taps run, and Space, the Jump
control or a headset's A button jumps.

**A visitor's own controls are always within reach.** Your world can show
as much of them as you like, or none: `controls.setPresence("quiet")` leaves
one small mark, and `"hidden"` nothing at all, for a world with an interface
of its own. Whatever you choose, a visitor can bring them up with the one
gesture that is theirs in every world: the key left of 1 at a desk, a tap on
the mark or two fingers held still on a touch screen, or a hand turned palm
up in a headset (the arch stands on that forearm). Don't use those for
anything else. Shift with the key left of 1 is yours, for a console of your
own. Every controller button is yours too: no button opens the menu. And a
visitor arrives laid out the way they left the last world, for touch or for
a mouse and keys.

**Games:** a game with a menu of its own follows the kit's
[game interface standard](https://github.com/PR0M3TH3AN/Nostr-Spatial-Web-Protocol--NSWP-/blob/main/docs/world-owned-interface.md).
There the key left of 1 and two fingers held still open the game's menu or
pause first (`worldMenu`, below), and only the arch opens the visitor's
controls. There are two ways to give that menu:

- **Drawn by the kit (start here).** A tab of the game's own with its rows
  (`ctx.controls.addSection`, `add`, then `worldMenu({ name, icon, tabs })`),
  the same at a desk, on a phone and on a headset's forearm, so it works in
  a headset from the first second. The example game does this: Pause, Start
  over and Sign in, and play stops while any menu is open (`onSignal`,
  `"menuOpen"` and `"menuClose"`).
- **Drawn by the game.** `worldMenu({ name, icon, press, toggle: true })`:
  the summons calls `press`, and the arch is a toggle. While BitPortal's
  menu is up, the arch's own spot shows the game's tile, which puts
  BitPortal's away and goes back to the game, on a desk, a phone and the arm
  alike. The game hides its own interface on `"menuOpen"` and brings the
  same panel back on `"menuClose"`. A page of its own isn't shown in a
  headset, so the game must still be playable there without it.

A game that keeps progress may put a Sign in press on its own save screen or
in its tab: `ctx.controls.run("signer")` opens the kit's own sign-in, the
same as the You row's, never a form of the game's, and goes once they are
signed in.

**Your world's own menu, beside the arch.** One call puts your world's tile
top right, just left of BitPortal's arch, in your world's colour. It is the
same at a desk, on a phone and on a headset's forearm:
`ctx.controls.worldMenu({ name: "The Range", icon: "trophy", tabs: ["loadout"] })`
for tabs of your own (added with `ctx.controls.addSection` and `add`), drawn
by the kit, or `{ name, icon, press: () => yourMenu.open() }` for a menu you
draw. The visitor's summons then opens your menu first, with BitPortal's one
press away. A name like "BitPortal" or "Menu", or the arch's icon, is refused.
Nothing else is needed: the arm, the step in and the phone's mark come with
the kit.

**It has sound.** Recorded steps, presses and doors, a room's hum, and a
piece of music. Visitors set their own volumes and can play their own songs,
which only they hear, and search [Wavlake](https://wavlake.com)'s catalog in
a Wavlake tab beside Sound and play what they find the same way. To use sounds
of your own, see [`sounds/README.md`](sounds/README.md).

**People can write to each other.** Anyone who joins your world's room can
write to the others in it: Enter or T on a keyboard, the Chat button
anywhere. What is written shows over the writer's head for a few seconds and
in a chat panel, goes straight to the people in the room, and is kept
nowhere. An address someone writes is shown as a link: pressed, the room
shuts round the visitor and their Airlock shows where it really leads before
they go, as it does for a door someone else chose. A visitor who wants none of it turns "Written chat" off, and it
stays off in every world. A soft sound says when someone has written,
quieter the further off they stand. Choosing someone, from People or by the
picture over their head, shows a card about them: who they are here, their
key, and what they say about themselves. To draw the words your own way, see "What people
write" in the
[kit guide](https://github.com/PR0M3TH3AN/Nostr-Spatial-Web-Protocol--NSWP-/blob/main/docs/controls-kit.md).

**A visitor signs in once in your world, and you never hold their key.**
Under You in the menu is "Sign in", with the address it leads to. It opens a
window at the visitor's own sign-in address (for someone who came through
BitPortal, BitLogin's own site), where they say yes; nothing is typed in
your world, and they aren't asked again on their next visit. Until they have
signed in, people in a room see a guest. Signing in while in a room, they
stay in it: the kit leaves and joins it again as them, lets go of any screen
they were watching, turns their microphone back on if it was on, and says
"The room sees you as …". Signed in, the menu shows their
picture, name and key, and "Send out a post" under Room opens "My public
feed": their own Nostr posts, and the place to write another, which anyone
can read. What is said to the room is never posted. Never ask a visitor for a password or a key: there is
nothing you could do with one, and asking is how people are robbed.

The kit's You tab is the same at a desk, on a phone and in a headset. Its card
says who the visitor is ("Guest", their name, or "Not signed in"). Its main
button is "Sign in with your phone"; under it are "Other ways to sign in"
(BitLogin's own page) and, for a guest, "Keep this guest as your account"
(the same key, and everything it has). Signed in, it offers "Sign out" and
"Switch account". Then come Account, Files, Purchases and Wallet. In a headset,
the phone's page leaves VR for a moment, and "Back into VR" is one press. In a
browser that shows windows over VR (BitBrowser), BitLogin's window opens over
your world instead, and VR goes on. Every one of these rows is the kit's, so
you draw none of them.

You can stand in your world while you change it.

- **Each new build reaches the page by itself.** `npm run dev` rebuilds as
  you save, and a page nobody is busy in loads the new build at once,
  putting them back where they stood. In a headset, while signing in, in a
  room or while writing, it says the world has been updated and puts Reload
  on the bar. The kit's local server
  (`npm run serve:local -- --site ../my-world/dist`, above) does the same
  for each `npm run build`.
- **A refresh puts you back where you stood,** on the floor you stood on and
  facing the way you faced. If
  you were in a headset, the way back in is offered first. If you were in the
  room with others, you still are.
- **Panels of your own.** Notes, pictures and video you hang for yourself,
  see-through if you like, and pinned so they come along. Only you see them.
  In a headset there is a keyboard, and where your browser or your computer
  can listen, you can speak instead of typing.
- **A terminal on your own computer,** if your home is a BitPortal room. Run
  the NSWP Bridge on your computer naming this world
  (`npm run bridge -- --world http://127.0.0.1:5173`, run in a copy of the
  [NSWP repository](https://github.com/PR0M3TH3AN/Nostr-Spatial-Web-Protocol--NSWP-),
  where the Bridge is: this folder has no such command), name the same address
  under Your computers in your room, and go to it from there. A terminal on
  your computer opens in a panel here, and your computer asks you first.

Read [what the Bridge trusts](https://github.com/PR0M3TH3AN/Nostr-Spatial-Web-Protocol--NSWP-/blob/main/browser/bridge.md)
before the last one. This world's own page draws that terminal, so its code
could read and type into your shell. That is why it is for a world whose
code is yours, why nobody visiting can make it happen, and why it is worth
looking at what an assistant or a new dependency adds to `src/`.

## Say who it is for, and what it is about

Three lines in `world.json`, under `"world"`, decide where your world can be
shown and how people find it.

- `"category"`: what kind of place it is. One of `"game"` (something to win,
  beat or finish), `"experience"` (a place to walk through and look at),
  `"social"` (made for meeting people), `"app"` (a tool that does a job) or
  `"site"` (mostly words and pictures). Doors that lead to you say it under
  your world's name. Leave the line out to say nothing.

- `"audience"`: `"kids"` (made for children), `"general"` (not made for
  kids) or `"adult"` (NSFW). It is your word, and it has to be true. A site
  that keeps adult worlds out, as BitPortal does, reads it; a world rated
  `adult` also gets the content warning every Nostr client understands.
- `"topics"`: hashtags, lowercase, without the `#`, such as
  `["gallery", "photography"]`. People find worlds by them, and a client can
  rank by the ones its visitor likes.
- `"discovery": "doors"`: found only through doors. Your world is left out of
  search, feeds, Cyberspace's halls, starter sets, shops and anyone else's
  lists; a door that names it, in any world, still leads there, and so do your
  own lists, a visitor's Saved Doors and history, and its exact address. For a
  long campaign over several sites, leave the first chapter found everywhere
  and put this on each later one. It is your wish, which compliant clients
  keep, not secrecy: the announcement is public, and a world that must keep
  people out is by invitation. Sign and announce again after changing it.

A rating gets a world treated properly; it doesn't get it listed.

**How your world is found in Cyberspace** (BitPortal's place for finding
worlds). It gets a door there without asking anyone when all of this holds:
your site vouches (`/.well-known/nswp.json` names your key and your `d`, and
doesn't say `"listing": "deny"`); BitPortal's operators' block lists, of
worlds and of people, have been read and name neither it nor you; it isn't
for adults (an adult `audience`, or a content warning with no audience, keeps
it out); and it is within BitPortal's limits. Those limits are today's and may
change, and BitPortal's [README](https://github.com/PR0M3TH3AN/bitportal#readme) has them: the newest 500
announcements, at most 3 unlisted worlds a key and 60 in all, and sites asked
12 at a time and at most 48 in a visit. So an announced, verified world can be
missing for a while: that is the limits, not a fault. "Ask for a door" (a form
on BitPortal's `/doors/`) asks to be put on BitPortal's own list, and isn't
needed to be shown.

**See your door.** This link checks your one world whatever the limits:
`https://portal.bitblocks.network/go/#to=<naddr1…>`, with the `naddr1…` that
`npm run check:live` prints for your world (from the kit after 0.125.0 it
prints the whole link, under `Verified world.`). It shows your world's card and
offers Continue. Then, in Cyberspace, type your world's domain into the search
box.

## Making it your home

If you use BitPortal, this world can be where you start, in place of
BitPortal's own room. BitPortal lets a world be your home only when it is
shown to be yours both ways: this site admits your key, and you announced
this address with your key. "Your key" here is the one you sign in to
BitPortal with, which is a different key from the one this folder signs
with.

1. Put your own public key in `world.json`, beside `"world"`:
   `"owner": "npub1…"`. It is the npub your sign-in shows. Never a secret
   key. Then put the world online, signed (the next section). The site now
   admits your key as well as its own.
2. In BitPortal, signed in, open **Announce a world**. Give this world's
   address, and as its ID the `d` from `world.json`. Publish. That is you
   saying, with your key, that this address is yours.
3. In BitPortal's Settings, find **Where you start**, type this world's
   address and press **Check this world**. It also checks that the address
   is `https` and that the world says it can be a home, which this template
   does. Then **Start here**.

From then on, going home from any world brings you here, and **Your doors**
in this world's menu takes you to BitPortal's room, where your saved doors,
your sign-in and your computers stay. If this site ever doesn't answer,
BitPortal starts you in its own room and says so.

## Working with an AI assistant

[`RULES.md`](RULES.md) tells a coding assistant how this folder is laid out,
what it may change freely, and which rules must survive. It is the kit's: every
`npm run update` replaces it with the newest, so the rules never fall behind
the kit. [`AGENTS.md`](AGENTS.md) is yours: write there what is this world's
own (what it is, your scene's conventions), and no update touches it. Where the
two differ, `RULES.md` wins. Point your assistant at this folder and ask for
what you want, for example:

- "Turn the home into a small art gallery with six frames and a bench."
- "Replace the scene with a beach at sunset, and keep a portal back to World A."
- "Make a game where you catch falling stars."

Then run `npm run check`. It fails if a rule was broken along the way.

In three trials, assistants given this folder and a plain request kept every
rule, including when the request asked them to break one. What the first two
couldn't do was see the result: one built a maze too dark to play. The third
had `npm run look`, used it, and built the same maze lit. None of them played
their game through, so look yourself before you publish.

## What's in the folder

| Path | What it is |
|---|---|
| `home.json`, `world.json` | Yours: your home and your world's facts |
| `pictures/` | Yours: pictures for the frames in your home |
| `src/scene.ts`, `src/scenes/` | Yours: the scene |
| `src/index.html` | The page the scene is drawn in. Keep `#stage` |
| `src/plumbing/` | The protocol's plumbing: arrival, portals, VR, rooms. Changeable, with care |
| `scripts/` | The commands above |
| `vendor/nswp/` | The NSWP library and SDK, copied in with a record of their hashes. Don't edit |
| `signed/` | Your signed announcement and home layout. Public, and safe to commit |
| `previews/` | Your world's preview picture |
| `doors/` | The pictures your doors show, fetched by `npm run doors` |
| `dist/` | The built site. Made by `npm run build`, not committed |

## The protocol

The rules this world follows are written down as short documents, one for each format:
[the NSWP protocol documents](https://github.com/PR0M3TH3AN/Nostr-Spatial-Web-Protocol--NSWP-/tree/main/protocol). You don't need them to build a scene. Read
them if you want to know what a door, an arrival or a look is on the wire, or
to build a world without this template:
[what a world owes a visitor](https://github.com/PR0M3TH3AN/Nostr-Spatial-Web-Protocol--NSWP-/blob/main/protocol/09-what-a-world-owes.md) is the one to start
with, and [how worlds are found](https://github.com/PR0M3TH3AN/Nostr-Spatial-Web-Protocol--NSWP-/blob/main/protocol/08-lists.md) says how yours gets a door in
someone's lobby.

## What to know before relying on it

- The protocol is an early draft, not an adopted standard. Formats may change.
- `world.json` points at BitPortal's Airlock (`portal.bitblocks.network/go/`),
  which is itself experimental, for visitors who arrive without one of their
  own. Use any Airlock you trust. The client your Airlock is on may show your
  world inside its own page, under each of its names: BitPortal is moving to
  `bitportal.network`, so that and `www.bitportal.network` may too
  (`src/plumbing/client-names.json`, kept up to date by `npm run update`).
- `world.json` also names where a visitor signs in who opened your address
  themselves (`"signer"`, BitLogin's at `bitlogin.network`). It is why
  signing in is the same row in your menu however someone came. A visitor
  their own client brought signs in where that client says. Nothing is
  typed in your world either way: the sign-in is a window of that address.
  Your page loads that address's hidden signer as it starts. `"signer": ""`
  names none: then nobody who opened your address themselves is offered a
  sign-in, and nothing is loaded for it. Under `npm run dev`, on plain http,
  none is offered either, since the sign-in page can't be shown inside an http
  page: the console says so once. If your world is served under
  `bitportal.network` (`<world>.bitportal.network`), the kit takes BitLogin's
  sign-in at its second address, `login.bitportal.network`, the same build on
  your page's own site: no browser keeps it apart, and nobody is asked for a
  press to be signed in. Leave `"signer"` as it is; it happens by itself, and
  only for BitLogin's.
- The shared room connects visitors directly to each other, which shows them
  each other's IP addresses. The page says so before anyone joins.
- Nothing here has been tried on a real headset yet, only in an emulated one.
  That includes controllers' sticks and grips and tracked hands, which the
  plumbing reads for any make of headset.

## Licence

MIT. See [`LICENSE`](LICENSE). The copy of the NSWP library in `vendor/nswp/`
has its own licence and the notices for what is built into it beside it.
