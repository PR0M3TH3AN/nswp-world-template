/**
 * Entries of the kit this folder uses that a world's own tsconfig.json may not name yet. That file is the world's, and
 * an update never touches it, so an entry added since the world was made is said here instead: without this, `npm run
 * check` would fail in every world that updated.
 */
declare module "nswp-sdk/keep-open" {
  type Kit = typeof import("../../vendor/nswp/sdk-types/keep-open");
  export const GAME_KEYS: Kit["GAME_KEYS"];
  export const CANT_HOLD_KEYS: Kit["CANT_HOLD_KEYS"];
  export const keepOpen: Kit["keepOpen"];
  export const leavingOnPurpose: Kit["leavingOnPurpose"];
  export const refuseShortcuts: Kit["refuseShortcuts"];
  export type KeepOpen = import("../../vendor/nswp/sdk-types/keep-open").KeepOpen;
  export type KeepOpenOptions = import("../../vendor/nswp/sdk-types/keep-open").KeepOpenOptions;
}
