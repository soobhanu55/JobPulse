// Local preview with the same security headers as the live site.   node dev.js
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, resolve, sep } from "node:path";

const root = join(import.meta.dirname, "site"), { headers } = JSON.parse(await readFile(join(import.meta.dirname, "vercel.json"), "utf8")).headers[0];
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
createServer(async (req, res) => {
  const path = resolve(root, "." + decodeURIComponent(new URL(req.url, "http://x").pathname).replace(/\/$/, "/index.html"));
  try {
    if (!path.startsWith(root + sep)) throw 0;
    const body = await readFile(path);
    res.writeHead(200, { ...Object.fromEntries(headers.map(h => [h.key, h.value])), "Content-Type": types[extname(path)] ?? "application/octet-stream" }).end(body);
  } catch { res.writeHead(404).end("Not found"); }
}).listen(4173, "127.0.0.1", () => console.log("http://localhost:4173"));
