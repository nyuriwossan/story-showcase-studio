import { current, identity, makeLayer, type Session } from "../model";
import { defaults, effect, type Rich, type Run } from "./settings";
function inline(input: string, r: Rich) {
  let text = "";
  function parse(s: string, depth = 0) {
    if (depth > 8) {
      text += s;
      return;
    }
    const re = /\{([^{}|\n]+)\|([^{}|\n]+)\}|(\*\*|__|~~|\*|_)(.+?)\3/g;
    let i = 0;
    for (const m of s.matchAll(re)) {
      text += s.slice(i, m.index);
      const start = text.length;
      if (m[1]) {
        text += m[1];
        r.rubies.push({
          start,
          end: text.length,
          reading: m[2],
          color: "#593c42",
          font: r.ja,
          size: 0.47,
          gap: 2,
        });
      } else {
        parse(m[4], depth + 1);
        const run: Run = { start, end: text.length };
        if (m[3] === "~~") run.fx = [effect("打ち消し")];
        else if (m[3].length === 2) run.weight = 700;
        else run.italic = true;
        r.runs.push(run);
      }
      i = m.index + m[0].length;
    }
    text += s.slice(i);
  }
  parse(input);
  return text;
}
// Keep each source verbatim for publication. No HTML, network or DOM parser.
export function convert(s: Session, source: string) {
  if (!source.trim()) throw Error("Markdownを入力してください");
  const p = current(s);
  const lines = source.replace(/\r\n?/g, "\n").split("\n");
  const unsupported: string[] = [];
  if (lines.length > 50 - p.blocks.length || source.length > 30000)
    throw Error("変換後は最大50ブロック、原文は3万字までです");
  let fence = false;
  let selected = "";
  for (const [i, line] of lines.entries()) {
    const literal = fence || /^`{3}|^~~~|<[^>]*>|!?\[|\x60|\\/.test(line);
    if (/^`{3}|^~~~/.test(line)) fence = !fence;
    const heading = !literal && line.match(/^(#{1,3})\s+(.+)/);
    const rule = !literal && /^\s*(?:-{3,}|\*{3,}|_{3,})\s*$/.test(line);
    const table = !literal && /^\s*\|.+\|\s*$/.test(line);
    const list = !literal && line.match(/^\s*([-*+]|\d+[.)])\s+(.+)/);
    const quote = !literal && /^>\s?/.test(line);
    const kind = literal
      ? "原文"
      : heading
        ? "見出し" + heading[1].length
        : rule
          ? "区切り線"
          : table
            ? "表"
            : list
              ? "リスト"
              : quote
                ? "引用"
                : "本文";
    if (literal || /^#{4}|^!|^\s*\[/.test(line))
      unsupported.push(String(i + 1));

    const cells = table
      ? line
          .trim()
          .slice(1, -1)
          .split(/\|(?![^{}|]*\})/)
      : [line];
    if (
      table &&
      i > 0 &&
      /^\s*\|.+\|\s*$/.test(lines[i - 1]) &&
      cells.every((c) => /^\s*:?-{3,}:?\s*$/.test(c))
    )
      continue;
    if (cells.length > 30) throw Error("表は1行30列までです");
    const width = (p.width * 0.9) / cells.length;
    const size =
      Math.max(10, Math.min(48, p.width * 0.039)) *
      (heading ? 2.25 - heading[1].length * 0.35 : 1);
    const layers = cells.map((cell, j) => {
      const r = defaults();
      Object.assign(r, {
        align: "先頭",
        cross: "先頭",
        fit: "自動拡張",
        weight: heading ? 700 : 400,
      });
      if (quote || table)
        Object.assign(r, {
          plate: "半透明帯",
          paper: "#dfebe8",
          pad: 4,
          radius: 0,
          border: table ? 1 : 0,
          edge: "#78938e",
        });
      const value = heading
        ? heading[2]
        : quote
          ? cell.replace(/^>\s?/, "")
          : list
            ? (list[1].length === 1 ? "• " : list[1] + " ") + list[2]
            : cell;
      const text = literal ? cell : rule ? "" : inline(value, r);
      const l = makeLayer(
        rule ? "shape" : "text",
        kind + (table ? " " + (j + 1) : ""),
        {
          x: p.width * 0.05 + width * (j + 0.5),
          y: rule ? 32 : 12 + size * 0.75,
          w: Math.max(1, width - 10),
          h: rule ? 3 : size * 1.5,
          fontSize: size,
          text,
          fill: s.project.theme.ink,
          ...(rule ? { shape: "line" } : { rich: r }),
        },
      );
      if (!selected) selected = l.id;
      return l;
    });
    const b = {
      ...identity(),
      name: kind,
      height: Math.max(64, Math.ceil(size * 1.5 + 24)),
      mode: "auto" as const,
      layers,
    };
    p.blocks.push(b);
    p.order.push(b.id);
  }
  p.mode = "auto";
  s.selection = [selected];
  s.scope = p.blocks.find((b) => b.layers.some((l) => l.id === selected))!.id;
  (s.project.publication.markdown ??= []).push(source);
  return unsupported;
}
