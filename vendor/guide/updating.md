# Keeping the kit up to date

How `npm run update` brings the newest kit, and what it leaves alone. Part of the template's [README](../../README.md); `npm run update`
keeps this page current, so write your own notes elsewhere.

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
- The README, `CLAUDE.md`, `src/index.html` and `items/README.md` are replaced
  only while each is still the template's own, word for word. One you changed
  is yours: it is left, and the update says where the template's newest is.
- `.gitignore`: lines the template's has and yours doesn't are added at its end.
  None of yours is taken away.
- `tsconfig.json`: a part of the kit it doesn't name yet gets its line, so that
  a scene of yours can import it. Nothing else in it is changed.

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
