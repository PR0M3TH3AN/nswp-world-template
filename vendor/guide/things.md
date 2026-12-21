# Things people carry, and making your own

What happens to a visitor's things in your world, and how to make and sign an item of your own. Part of the template's [README](../../README.md); `npm run update`
keeps this page current, so write your own notes elsewhere.

## Things people carry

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

## Making an item of your own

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
