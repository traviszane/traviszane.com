// Dump Studio's page (built in traviszane/dump-studio: `python browser/build.py`, no --preset, so it
// carries no look) is bundled into the Worker as a string; src/dump/api.ts serves it on the dump host.
import appHtml from "./app.html?raw";
import { handleDump } from "./api";

export const dumpResponse = (request: Request, env: unknown) => handleDump(request, env, appHtml);
