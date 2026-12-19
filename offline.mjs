// Scope all cached URLs and cache deletion to this one build directory.
import fs from "node:fs";
import { createHash } from "node:crypto";
export function offline(root) {
  const manifest = {
    name: "作品紹介画像工房 · Phase 9",
    short_name: "紹介画像工房",
    start_url: "./",
    scope: "./",
    display: "standalone",
    theme_color: "#12695e",
    background_color: "#f2f6f5",
    icons: [
      ...[192, 512].map((n) => ({
        src: "icon-" + n + ".png",
        sizes: n + "x" + n,
        type: "image/png",
      })),
      { src: "studio.svg", sizes: "any", type: "image/svg+xml" },
    ],
  };
  fs.writeFileSync(root + "studio.webmanifest", JSON.stringify(manifest));
  fs.writeFileSync(
    root + "studio.svg",
    '<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 100 100"><rect width="100" height="100" fill="#12695e" rx="22"/><path d="M15 26Q32 19 47 32V79Q32 66 15 73ZM85 26Q68 19 53 32V79Q68 66 85 73Z" fill="#fff"/></svg>',
  );
  const html = fs
    .readFileSync(root + "index.html", "utf8")
    .replace(
      "<title>",
      '<link rel="manifest" href="./studio.webmanifest"><link rel="apple-touch-icon" href="./icon-192.png"><title>',
    );
  fs.writeFileSync(root + "index.html", html);
  const urls = [
    "./",
    "index.html",
    "studio.webmanifest",
    "studio.svg",
    "icon-192.png",
    "icon-512.png",
    "lake.webp",
    ...fs.readdirSync(root + "assets").map((x) => "assets/" + x),
  ];
  const hash = createHash("sha256").update(JSON.stringify(urls));
  for (const url of urls.slice(1)) hash.update(fs.readFileSync(root + url));
  const build = hash.digest("hex");
  fs.writeFileSync(
    root + "sw.js",
    `
 const prefix="studio-v9:"+self.registration.scope+":",key=prefix+"${build}"
 const urls=${JSON.stringify(urls)}.map(path=>new URL(path,self.registration.scope).href)
 self.addEventListener("install",event=>event.waitUntil(caches.open(key).then(cache=>cache.addAll(urls))))
 self.addEventListener("activate",event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==key).map(k=>caches.delete(k)))) ))
 self.addEventListener("fetch",event=>{
 const req=event.request
 if(req.method==="GET"&&urls.includes(req.url))event.respondWith(caches.open(key).then(async cache=>(await cache.match(req))||fetch(req)))
 })`,
  );
}
