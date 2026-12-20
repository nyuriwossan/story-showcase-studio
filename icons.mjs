// Package an opaque square master, never crop the decorative frame.
import { execFileSync } from "node:child_process";
const magick = (...args) => execFileSync("magick", args, { encoding: "utf8" });
const src = "artwork/icon.png";
const [w, h, opaque] = magick(
  "identify",
  "-format",
  "%w %h %[opaque]",
  src,
).split(" ");
if (w !== h || +w < 512 || opaque.toLowerCase() !== "true")
  throw Error("Use an opaque square master of at least 512px.");
for (const [name, size] of [
  ["icon-192", 192],
  ["icon-512", 512],
  ["apple-touch-icon", 180],
  ["favicon", 32],
  ["maskable-192", 192],
  ["maskable-512", 512],
]) {
  const mask = name.startsWith("maskable");
  const side = mask ? Math.floor(size * 0.36) * 2 : size;
  const resize = side + "x" + side,
    extent = size + "x" + size;
  magick(
    src,
    "-filter",
    "Lanczos",
    "-resize",
    resize,
    ...(mask
      ? [
          "-virtual-pixel",
          "edge",
          "-set",
          "option:distort:viewport",
          extent + "-" + (size - side) / 2 + "-" + (size - side) / 2,
          "-distort",
          "SRT",
          "0",
          "+repage",
        ]
      : []),
    "-strip",
    "PNG24:public/" + name + ".png",
  );
}
