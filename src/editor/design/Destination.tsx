import { roots, verifyProject, type Project } from "../model";
import { settings, zeta, type Profile } from "../publication";
import faces from "../type/faces";
import { defaults } from "../type/settings";
import { Sampler } from "../Sampler";

export const initialType = {
  bodyFace: faces[1].id,
  titleFace: faces[0].id,
  bodySize: 36,
  titleSize: 64,
  bodyLine: 1.6,
  titleLine: 1.3,
};
export function applyDestination(
  original: Project,
  ids: string[],
  preset: Profile,
  existing: boolean,
) {
  const p = structuredClone(original);
  const s = (p.publication.station = structuredClone(settings(p)));
  const index = s.profiles.findIndex(
    (x) => JSON.stringify(x) === JSON.stringify(preset),
  );
  if (index < 0 && s.profiles.length >= 100)
    throw Error("掲載先の上限は100件です");
  s.active = index >= 0 ? index : s.profiles.push(structuredClone(preset)) - 1;
  const t = preset.typography ?? initialType;
  let count = 0;
  for (const pg of p.pages) {
    if (!ids.includes(pg.id)) continue;
    const palette = !pg.pins?.includes("配色"),
      fonts = !pg.pins?.includes("書体");
    if (!pg.fixBackground && palette) {
      pg.linked = false;
      pg.transparent = false;
      pg.background = preset.bg;
      if (pg.design) pg.design.bg = preset.bg;
    }
    if (pg.design && palette)
      Object.assign(pg.design, {
        body: preset.ink,
        main: preset.title,
        sub: preset.title,
        accent: preset.accent,
      });
    if (pg.design && fonts)
      Object.assign(pg.design, {
        copy: t.bodyFace,
        title: t.titleFace,
        heading: t.titleFace,
      });
    for (const l of roots(pg)) {
      if (l.locked || l.mark?.fixed || l.mark?.private || l.mark?.parked)
        continue;
      if (!existing && l.mark?.owner === "rule" && l.decor)
        l.decor.ink = preset.accent;
      if (l.type !== "text" || (!fonts && !palette)) continue;
      const heading = /^[題見名問関]$/.test(l.mark?.role ?? "");
      if (palette) {
        l.binding = "fixed";
        l.fill = heading ? preset.title : preset.ink;
      }
      if (fonts) {
        const r = (l.rich ??= defaults());
        l.fontSize = heading ? t.titleSize : t.bodySize;
        r.min = Math.min(r.min, l.fontSize);
        r.ja = heading ? t.titleFace : t.bodyFace;
        if (r.ja === "PretendardJP" && !existing) r.latin = r.ja;
        r.leading = heading ? t.titleLine : t.bodyLine;
      }
      count++;
    }
  }
  return { p: verifyProject(p), count };
}
export function Destination({
  profiles,
  value,
  change,
}: {
  profiles: Profile[];
  value: Profile;
  change: (x: Profile) => void;
}) {
  const choices = [
    zeta,
    ...profiles.filter((x) => JSON.stringify(x) !== JSON.stringify(zeta)),
  ];
  const t = value.typography ?? initialType;
  return (
    <section>
      <h3>掲載先向け制作</h3>
      <p>
        ZETA 背景 #151516 は利用者の掲載で同化を確認。本文 #B9B9BB と Pretendard
        JP
        は制作の推奨候補です。公式値・公式書体ではありません。サイズ・行間も調整できます。
      </p>
      <label>
        掲載先プロファイル
        <select
          value={choices.findIndex(
            (x) => JSON.stringify(x) === JSON.stringify(value),
          )}
          onChange={(e) => change(choices[+e.target.value])}
        >
          <option value="-1" disabled>
            調整中
          </option>
          {choices.map((x, i) => (
            <option key={i} value={i}>
              {x.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        保存名
        <input
          maxLength={160}
          value={value.name}
          onChange={(e) => change({ ...value, name: e.target.value })}
        />
      </label>
      {(["bg", "ink", "title", "accent"] as const).map((k, i) => {
        const label = ["背景", "本文", "見出し", "アクセント"][i] + "色";
        const put = (c: string) => change({ ...value, [k]: c });
        return (
          <label key={k}>
            {label} {value[k]}
            <input
              aria-label={"制作" + label}
              type="color"
              value={value[k]}
              onChange={(e) => put(e.target.value)}
            />
            <Sampler target={"制作" + label} apply={put} />
          </label>
        );
      })}
      {(["body", "title"] as const).map((k) => {
        const label = k === "body" ? "本文" : "見出し";
        return (
          <div key={k}>
            <label>
              {label}書体
              <select
                value={t[`${k}Face`]}
                onChange={(e) =>
                  change({
                    ...value,
                    typography: { ...t, [k + "Face"]: e.target.value },
                  })
                }
              >
                {faces
                  .filter((f) => f.lang === "ja")
                  .map((x) => (
                    <option key={x.id} value={x.id}>
                      {x.name}
                      {x.id === "PretendardJP" ? "（推奨）" : ""}
                    </option>
                  ))}
              </select>
            </label>
            {(["Size", "Line"] as const).map((v) => (
              <label key={v}>
                {label}
                {v === "Size" ? "サイズ px" : "行間（倍）"}
                <input
                  type="number"
                  min={v === "Size" ? 4 : 1}
                  max={v === "Size" ? 600 : 4}
                  step={v === "Size" ? 1 : 0.1}
                  value={t[`${k}${v}`] || ""}
                  onChange={(e) =>
                    change({
                      ...value,
                      typography: { ...t, [k + v]: +e.target.value },
                    })
                  }
                />
              </label>
            ))}
          </div>
        );
      })}
      <p>
        確定時に作品の背景と文字、共通配色に反映し、掲載先を作品全体で選択します。設定を変更した場合は別プロファイルとして保存します。
      </p>
    </section>
  );
}
