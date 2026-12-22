# Working on your world from inside it

Your own computer's terminal, and an assistant, inside the world you are building. Part of the template's [README](../../README.md); `npm run update`
keeps this page current, so write your own notes elsewhere.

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
of your own, see [`sounds/README.md`](../../sounds/README.md).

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
  (`npm run serve:local -- --site ../my-world/dist`, in the README's
  "On your own phone and headset") does the same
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
