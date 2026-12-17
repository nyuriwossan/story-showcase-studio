// Narrow SVG profile. No HTML, DOM insertion, image decoder, URL resolution or CSS.
type Style = { fill: string; stroke: string; width: number; opacity: number };
type Item = Style & { path: string };
function reject(): never {
  throw Error(
    "SVGを読み込めません。viewBox付きの基本図形・パスと16進色のみ対応。外部参照・CSS・変換・スクリプトは禁止です",
  );
}
function numeric(s: string) {
  if (
    !/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(s) ||
    Math.abs(+s) > 100000
  )
    reject();
  return +s;
}
function list(s: string) {
  return s
    .trim()
    .split(/[ ,\t\r\n]+/)
    .map(numeric);
}
function data(d: string) {
  const tokens = d.match(/[a-z]|[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?/gi);
  if (
    !tokens ||
    !/^\s*[Mm]/.test(d) ||
    tokens.join("") !== d.replace(/[ ,\t\r\n]/g, "")
  )
    reject();
  const counts: Record<string, number> = {
    M: 2,
    L: 2,
    H: 1,
    V: 1,
    C: 6,
    S: 4,
    Q: 4,
    T: 2,
    A: 7,
    Z: 0,
  };
  for (let i = 0; i < tokens.length;) {
    const cmd = tokens[i++].toUpperCase(),
      n = counts[cmd];
    if (n === undefined) reject();
    if (!n) continue;
    do {
      for (let j = 0; j < n; j++) {
        const v = numeric(tokens[i++]);
        if (cmd === "A" && (j === 3 || j === 4) && v !== 0 && v !== 1) reject();
      }
    } while (i < tokens.length && !/^[a-z]$/i.test(tokens[i]));
  }
  return tokens.join(" ");
}
export function parseSVG(source: string) {
  if (source.length > 160000 || /[&!]/.test(source)) reject();
  const s = source
    .trim()
    .replace(
      /^<\?xml\s+version=["']1\.0["'](?:\s+encoding=["']UTF-8["'])?\s*\?>/i,
      "",
    )
    .trim();
  const stack: { tag: string; style: Style }[] = [],
    items: Item[] = [];
  let pos = 0,
    view: number[] | undefined,
    count = 0;
  const tagRx =
    /<(\/?)([a-z]+)((?:\s+[a-zA-Z-]+\s*=\s*(?:"[^"<>]*"|'[^'<>]*'))*)\s*(\/?)>\s*/gy;
  while (pos < s.length) {
    tagRx.lastIndex = pos;
    const m = tagRx.exec(s);
    if (!m || ++count > 1000 || stack.length > 12) reject();
    pos = tagRx.lastIndex;
    const [, end, tag, raw, close] = m;
    if (end) {
      if (close || raw.trim() || stack.pop()?.tag !== tag) reject();
      continue;
    }
    const parent = stack.at(-1);
    if (
      !parent
        ? tag !== "svg" || view
        : !["svg", "g"].includes(parent.tag) || tag === "svg"
    )
      reject();
    const attrs = new Map<string, string>();
    for (const v of raw.matchAll(/([a-zA-Z-]+)\s*=\s*(".*?"|'.*?')/gs)) {
      if (attrs.has(v[1])) reject();
      attrs.set(v[1], v[2].slice(1, -1).trim());
    }
    function take(k: string, fallback?: string) {
      const v = attrs.get(k) ?? fallback;
      if (v == null) reject();
      attrs.delete(k);
      return v;
    }
    const num = (k: string, fallback?: string) => numeric(take(k, fallback));
    const style = {
      ...(parent?.style ?? {
        fill: "#000",
        stroke: "none",
        width: 1,
        opacity: 1,
      }),
    };
    for (const k of ["fill", "stroke"] as const) {
      const value = take(k, style[k]);
      if (!/^(?:none|#[0-9a-f]{3}|#[0-9a-f]{6})$/i.test(value)) reject();
      style[k] = value;
    }
    style.width = num("stroke-width", String(style.width));
    style.opacity *= num("opacity", "1");
    if (
      style.width < 0 ||
      style.width > 1000 ||
      style.opacity < 0 ||
      style.opacity > 1
    )
      reject();
    let path = "";
    switch (tag) {
      case "svg": {
        const ns = "http://www.w3.org/2000/svg";
        if (take("xmlns", ns) !== ns) reject();
        view = list(take("viewBox"));
        if (view.length !== 4 || Math.min(view[2], view[3]) < 1) reject();
        num("width", "1");
        num("height", "1");
        break;
      }
      case "g":
        break;
      case "path":
        path = data(take("d"));
        break;
      case "polygon":
      case "polyline": {
        const pts = list(take("points"));
        if (pts.length < 4 || pts.length % 2) reject();
        path = "M" + pts.join(" ") + (tag === "polygon" ? "Z" : "");
        break;
      }
      case "rect": {
        const x = num("x", "0"),
          y = num("y", "0"),
          w = num("width"),
          h = num("height");
        if (w <= 0 || h <= 0) reject();
        path = "M" + x + " " + y + "h" + w + "v" + h + "h" + -w + "Z";
        break;
      }
      case "line":
        path =
          "M" +
          num("x1", "0") +
          " " +
          num("y1", "0") +
          "L" +
          num("x2", "0") +
          " " +
          num("y2", "0");
        break;
      case "circle":
      case "ellipse": {
        const x = num("cx", "0"),
          y = num("cy", "0"),
          rx = num(tag === "circle" ? "r" : "rx"),
          ry = tag === "circle" ? rx : num("ry");
        if (rx <= 0 || ry <= 0) reject();
        const arc = "a" + rx + " " + ry + " 0 1 0 ";
        path =
          "M" +
          (x - rx) +
          " " +
          y +
          arc +
          2 * rx +
          " 0" +
          arc +
          -2 * rx +
          " 0Z";
        break;
      }
      default:
        reject();
    }
    if (attrs.size) reject();
    if (path) items.push({ ...style, path });
    if (!close) stack.push({ tag, style });
  }
  if (!view || stack.length || !items.length || items.length > 400) reject();
  return { view, items };
}
export function paintSVG(
  g: CanvasRenderingContext2D,
  raw: string,
  w: number,
  h: number,
) {
  const {
    items,
    view: [x, y, W, H],
  } = parseSVG(raw);
  g.save();
  g.translate(-w / 2, -h / 2);
  g.beginPath();
  g.rect(0, 0, w, h);
  g.clip();
  g.scale(w / W, h / H);
  g.translate(-x, -y);
  for (const it of items) {
    const p = new Path2D(it.path);
    g.save();
    g.globalAlpha *= it.opacity;
    if (it.fill !== "none") {
      g.fillStyle = it.fill;
      g.fill(p);
    }
    if (it.stroke !== "none" && it.width) {
      g.strokeStyle = it.stroke;
      g.lineWidth = it.width;
      g.stroke(p);
    }
    g.restore();
  }
  g.restore();
}
