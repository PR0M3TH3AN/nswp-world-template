# Hosting, pictures, tips and moving

The details behind the README's "Put it online". Part of the template's [README](../../README.md); `npm run update`
keeps this page current, so write your own notes elsewhere.

## Hosting notes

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

## A picture of your world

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

## Tips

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

## Moving your world to a new address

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
