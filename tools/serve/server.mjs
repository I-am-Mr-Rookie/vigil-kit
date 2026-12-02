// Tiny static server for built apps. Usage: node tools/serve/server.mjs <distDir>
// PORT env (default 8080). Serves /healthz. No user data, no outbound calls.
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, resolve, sep } from "node:path";
import { gzipSync } from "node:zlib";

const root = resolve(process.argv[2] ?? process.env.DIST_DIR ?? "dist");
const port = Number(process.env.PORT ?? 8080);

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
};
const COMPRESSIBLE = new Set([".html", ".js", ".css", ".json", ".webmanifest", ".svg", ".txt"]);

/** Hashed build assets never change; everything else must revalidate so offline updates work. */
export function cacheControl(urlPath) {
  return urlPath.startsWith("/assets/") ? "public, max-age=31536000, immutable" : "no-cache";
}

async function resolveFile(urlPath) {
  const rel = normalize(decodeURIComponent(urlPath)).replace(/^([/\\])+/, "");
  const full = join(root, rel);
  if (full !== root && !full.startsWith(root + sep)) return null;
  try {
    const s = await stat(full);
    if (s.isDirectory()) return resolveFile(join(rel, "index.html").split(sep).join("/"));
    return full;
  } catch {
    return null;
  }
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", "http://localhost");
  const headers = { "X-Content-Type-Options": "nosniff", "Referrer-Policy": "no-referrer" };
  if (url.pathname === "/healthz") {
    res.writeHead(200, { ...headers, "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" });
    res.end(req.method === "HEAD" ? undefined : "ok\n");
    return;
  }
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, { ...headers, Allow: "GET, HEAD" });
    res.end();
    return;
  }
  let file;
  try {
    file = await resolveFile(url.pathname);
  } catch {
    file = null;
  }
  let urlPath = url.pathname;
  // Paths without an extension fall back to index.html; missing files with an extension are 404.
  if (!file && extname(url.pathname) === "") {
    file = await resolveFile("/index.html");
    urlPath = "/index.html";
  }
  if (!file) {
    res.writeHead(404, { ...headers, "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" });
    res.end("not found\n");
    return;
  }
  const ext = extname(file);
  const h = { ...headers, "Content-Type": TYPES[ext] ?? "application/octet-stream", "Cache-Control": cacheControl(urlPath), Vary: "Accept-Encoding" };
  let body = await readFile(file);
  if (COMPRESSIBLE.has(ext) && String(req.headers["accept-encoding"] ?? "").includes("gzip")) {
    body = gzipSync(body);
    h["Content-Encoding"] = "gzip";
  }
  h["Content-Length"] = String(body.length);
  res.writeHead(200, h);
  res.end(req.method === "HEAD" ? undefined : body);
});

server.listen(port, "0.0.0.0", () => {
  console.log(`serving ${root} on :${port}`);
});
