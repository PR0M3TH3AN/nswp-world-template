# Being found, and making it your home

The lines in `world.json` that say who your world is for, how Cyberspace finds it, and how it becomes the place you start. Part of the template's [README](../../README.md); `npm run update`
keeps this page current, so write your own notes elsewhere.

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
   key. Then put the world online, signed ([Put it online](../../README.md#put-it-online)). The site now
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
