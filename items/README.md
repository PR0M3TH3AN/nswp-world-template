# items/

An item's own files: its model, and any sound or script its description names. Your world serves them at
`https://<your world's address>/items/`, open to every site. Which worlds draw them, and where an item is shown as a plain outline instead,
is NSWP-17, "Where a file is fetched from".

`make-item` puts the model here, named by its hash, when you give it this folder and that address:

```bash
node vendor/nswp/nswp-cli.js make-item lantern.glb --title Lantern --host https://<your world's address>/items/ --files items --out lantern.item.json
```

Only files named by their hash (64 hex letters, then the kind of file, as `make-item` names them) are served: each
is sent as never changing. `npm run check` says if an item made here names a file at your world's address that isn't
served, before you publish it, and fails on an item whose file is kept here and named at an address that isn't
your world's (an item made before the address changed: make it again with the new `--host`, and sign it again).
