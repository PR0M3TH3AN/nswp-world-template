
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

If something doesn't load, open the menu's **Help** and choose **Read the fault
log**: it says what loaded, what was late and what failed.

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

`world.json` also lists the relays your world is announced on and reads from
(`"relays"`). BitRelay, `wss://relay.bitblocks.network`, comes first, and the
others after it. Add any you like, or take any out, BitRelay too.
A world made before BitRelay came first, with the four relays it was given, is
announced on BitRelay as well.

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

### Seeing it without a browser

```bash
npm run look
```

writes `look.png`, the view from where visitors arrive (it needs Google Chrome
installed). `npm run look -- --around` writes one picture each way, and
`npm run look -- --hold <name>` holds an item `npm run try-item` is trying. It is for
an AI assistant that can't open a browser, and for a quick check of your own.

## More, when you want it

Nothing here is needed to have a world online. Each is one page in
[`vendor/guide/`](vendor/guide/).

| You want to | Read |
|---|---|
| Build your own scene, set its controls, add music or WebAssembly | [Your own scene](vendor/guide/scene.md) |
| Know what happens to the things visitors carry, or make an item | [Things people carry](vendor/guide/things.md) |
| Know what visitors see of each other | [People in your world](vendor/guide/people.md) |
| Work on the world from inside it, with your own terminal | [Working from inside it](vendor/guide/inside.md) |
| Bring in the newest kit (`npm run update`) | [Keeping the kit up to date](vendor/guide/updating.md) |
| Choose a host, retake the picture, take tips, or move address | [Hosting, pictures, tips and moving](vendor/guide/online.md) |
| Say who it is for, be found in Cyberspace, or make it your home | [Being found](vendor/guide/found.md) |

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
   [Hosting notes](vendor/guide/online.md#hosting-notes). Then set `url` in `world.json` to that address, and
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
   At the end it says how many relays took it, and names those that didn't. If
   only one did, announce it again: while that relay is away, nobody finds you.

After changing `world.json` or `home.json` later, sign, build, upload and
announce again.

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
| `vendor/guide/` | The guide's pages, kept current by `npm run update`. Don't edit |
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
