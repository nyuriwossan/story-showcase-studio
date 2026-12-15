// Encoded dimensions before browser orientation correction.
export function dimensions(b: Uint8Array, mime: string) {
  const d = new DataView(b.buffer, b.byteOffset, b.byteLength),
    u = (i: number) => d.getUint16(i, true),
    ascii = (i: number) => String.fromCharCode(...b.slice(i, i + 4));
  if (mime === "image/png") return [d.getUint32(16), d.getUint32(20)];
  if (mime === "image/gif") return [u(6), u(8)];
  if (mime === "image/jpeg") {
    let i = 2;
    while (i + 9 < b.length && b[i] === 255) {
      if (b[i + 1] === 255) {
        i++;
        continue;
      }
      if (
        [
          192, 193, 194, 195, 197, 198, 199, 201, 202, 203, 205, 206, 207,
        ].includes(b[i + 1])
      )
        return [d.getUint16(i + 7), d.getUint16(i + 5)];
      i += 2 + d.getUint16(i + 2);
    }
  }
  if (mime === "image/webp") {
    const kind = ascii(12);
    if (kind === "VP8X")
      return [1 + u(24) + 65536 * b[26], 1 + u(27) + 65536 * b[29]];
    if (kind === "VP8 ") return [u(26) & 16383, u(28) & 16383];
    if (kind === "VP8L")
      return [
        1 + (u(21) & 16383),
        1 + ((d.getUint32(21, true) >>> 14) & 16383),
      ];
  }
  throw Error("画像の寸法を確認できません");
}
