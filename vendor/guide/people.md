# People in your world

What visitors get from each other in a world made from the template, with nothing for you to add. Part of the template's [README](../../README.md); `npm run update`
keeps this page current, so write your own notes elsewhere.

## Doors say what people thought

A door's sign can say what the people your visitor follows thought of where it leads: "★ 4.5 from 3". You add
nothing. It shows for a visitor who is signed in: their own rating, and the ratings of people they follow once they
have let your world see who that is. Run `npm run doors` again so each door's address is noted; a door without one
shows no rating.

## People look as they chose

In your world's room, everyone is the kit's **Docent**, a robot in their own look: its colours and finish, what is on
its head, and what its eye and chest show. You add nothing. To fit everyone's colours to your world, return
`figureStyle: { palette: [...] }` from your scene ([`RULES.md`](../../RULES.md), "Other people"). A visitor changes their
look in their own client, never in your world: the menu's "Change how you look" takes them there, and BitPortal shows
"Your look" over every world opened from it. A look they change while they are here, their client saying so after your world
came up, is worn at once, and everyone in your world's room sees the new one: you add nothing for that either.
The Docent's file comes with the kit and your build serves it from your own site (`docent/kit/`): upload the whole of
`dist/`, or other visitors are drawn as plain stand-ins. `npm run check` fails if it is missing.

## People can follow and write to each other

A person's card in your world's room has **Follow** and **Write to them, privately** on it, for someone who came by
name, when your visitor is signed in. The menu has **Following** and **Messages** tabs too. You add nothing: it comes
with the room. They are the visitor's own Nostr follow list and private messages. The first time in your world,
their sign-in address asks them whether your world may see to each. Your code is never handed a key or a message.
