// Runs the world on your own machine and rebuilds as you edit.
import { serveSite } from "./lib.mjs";

const { port } = await serveSite(Number(process.env.PORT ?? 5173));
console.log(`Your world is at http://127.0.0.1:${port}/`);
console.log(`With a pretend headset: http://127.0.0.1:${port}/?xr=emulate`);
// Its own process, which is what to stop: whatever listens on the port is the bundler's helper, and stopping that left
// this running (the stranger's walk, 2026-12-04, stop 7).
console.log(`Stop it with Ctrl+C, or: kill ${process.pid} (this server's own process).`);
