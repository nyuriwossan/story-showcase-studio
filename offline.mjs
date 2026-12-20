// Scope all cached URLs and cache deletion to this one build directory.
import fs from "node:fs";
import { createHash } from "node:crypto";
export const icons = [
  "favicon.png",
  "apple-touch-icon.png",
  "icon-192.png",
  "icon-512.png",
  "maskable-192.png",
  "maskable-512.png",
];
export function offline(root, release = false) {
  const version = createHash("sha256");
  for (const name of icons) version.update(fs.readFileSync(root + name));
  const suffix = "?v=" + version.digest("hex").slice(0, 12);
  const name = "作品紹介画像工房";
  const manifest = {
    id: "./",
    lang: "ja",
    name,
    short_name: name,
    description: "Story Showcase Studio",
    start_url: "./",
    scope: "./",
    display: "standalone",
    theme_color: "#170922",
    background_color: "#f2f6f5",
    icons: ["any", "maskable"].flatMap((purpose) =>
      [192, 512].map((n) => ({
        src:
          (purpose === "any" ? "icon" : "maskable") + "-" + n + ".png" + suffix,
        sizes: n + "x" + n,
        type: "image/png",
        purpose,
      })),
    ),
  };
  fs.writeFileSync(
    root + "studio.webmanifest",
    JSON.stringify(manifest, null, 2),
  );
  let html = fs
    .readFileSync(root + "index.html", "utf8")
    .replace(
      'href="data:,"',
      'type="image/png" sizes="32x32" href="./favicon.png' + suffix + '"',
    )
    .replace(
      "<title>",
      `<meta name="apple-mobile-web-app-title" content="${name}"><meta name="theme-color" content="#170922"><link rel="manifest" href="./studio.webmanifest${suffix}"><link rel="apple-touch-icon" sizes="180x180" href="./apple-touch-icon.png${suffix}"><title>`,
    );
  if (release) html = html.replace(/<meta name="robots"[^>]*>/, "");
  fs.writeFileSync(root + "index.html", html);
  const refs = ["studio.webmanifest", ...icons];
  const urls = [
    "./",
    "index.html",
    ...refs,
    ...refs.map((x) => x + suffix),
    ...(release ? [] : ["lake.webp"]),
    ...fs
      .readdirSync(root + "assets")
      .sort()
      .map((x) => "assets/" + x),
  ];
  const hash = createHash("sha256").update(JSON.stringify(urls));
  for (const url of urls.slice(1))
    hash.update(fs.readFileSync(root + url.split("?")[0]));
  const build = hash.digest("hex");
  fs.writeFileSync(
    root + "sw.js",
    `
 const prefix="${release ? "studio-release-v9:" : "studio-v9:"}"+self.registration.scope+":",key=prefix+"${build}"
 const urls=${JSON.stringify(urls)}.map(path=>new URL(path,self.registration.scope).href)
 self.addEventListener("install",event=>event.waitUntil(caches.open(key).then(cache=>cache.addAll(urls.map(url=>new Request(url,{cache:"reload"}))))))
 self.addEventListener("activate",event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==key).map(k=>caches.delete(k)))) ))
 self.addEventListener("fetch",event=>{
 const req=event.request
 if(req.method==="GET"&&urls.includes(req.url))event.respondWith(caches.open(key).then(async cache=>(await cache.match(req))||fetch(req)))
 })`,
  );
}
