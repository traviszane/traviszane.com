// Dump Studio's page (built in traviszane/dump-studio with `python browser/build.py --preset …`, so
// it carries the owner's look, which he chose to make public) is bundled into the Worker as a string; src/dump/api.ts serves it on the dump host.
import appHtml from "./app.html?raw";
import { handleDump } from "./api";

export const dumpResponse = (request: Request, env: unknown) => handleDump(request, env, appHtml);
