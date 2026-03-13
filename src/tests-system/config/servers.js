import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export const backend01 = await import(
  path.join(__dirname, "../../backend01/src/app.js")
).then(mod => mod.default);

export const backend02 = await import(
  path.join(__dirname, "../../backend02/src/app.js")
).then(mod => mod.default);

export const api = await import(
  path.join(__dirname, "../../api/src/app.js")
).then(mod => mod.default);
