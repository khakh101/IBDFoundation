// Drawings of the bowel wall, cut through and seen from the side, with the inside at the top.
// Used by the home journey and by the pages about each condition.
import { useId } from "react";

export type WallKind = "healthy" | "inflamed" | "narrowed" | "fistula" | "uc";

const LABELS: Record<WallKind, string> = {
  healthy: "A healthy bowel wall: an even lining on top of a support layer, muscle and an outer layer.",
  inflamed: "Bowel wall in inflamed Crohn's disease: two swollen patches with deep cracks that reach into the muscle, and healthy lining between them.",
  narrowed: "Bowel wall in narrowing Crohn's disease: the wall is thick and scarred, and only a thin passage is left.",
  fistula: "Bowel wall in fistulating Crohn's disease: a tunnel runs from the inside through every layer and out of the bowel, with a pocket of pus beside it.",
  uc: "Bowel wall in ulcerative colitis: the whole lining is red with shallow sores and no gaps, and the deeper layers stay calm.",
};
const CAPTIONS: Record<WallKind, string> = {
  healthy: "Healthy: the lining is even and calm.",
  inflamed: "Inflamed: patches with deep ulcers, and healthy lining between them.",
  narrowed: "Narrowed: a thick, scarred wall leaves only a thin passage.",
  fistula: "Fistulating: a tunnel runs right through the wall.",
  uc: "Ulcerative colitis: the whole lining is sore without gaps. The layers below stay calm.",
};

const C = { lumen: "#FFFBF8", lining: "#F4A0A6", gland: "#FCE3E0", support: "#FBDAD6", muscle: "#DE7584", muscle2: "#CF6274", outer: "#F0C2BD", sick: "#C93A52", deep: "#A3253E", ulcer: "#F3DFB4", ink: "#1B3A5C" };

/** How high the lining stands at x: swollen patches and strictures push it up into the passage. */
const swell = (kind: WallKind, x: number) => {
  const hill = (at: number, w: number) => Math.exp(-(((x - at) / w) ** 4));
  if (kind === "inflamed") return 9 * hill(92, 46) + 9 * hill(266, 40);
  if (kind === "narrowed") return 24 * Math.exp(-(((x - 165) / 82) ** 4));
  if (kind === "fistula") return 9 * hill(165, 70);
  return kind === "uc" ? 3 : 0;
};
const sickAt = (kind: WallKind, x: number) => kind === "uc" || (kind !== "healthy" && swell(kind, x) > 3.5);

const line = (y: (x: number) => number, from = 0, to = 330) => {
  const pts: string[] = [];
  for (let x = from; x <= to; x += 5) pts.push(`${x} ${y(x).toFixed(1)}`);
  return pts.join("L");
};

export function Wall({ kind, caption = CAPTIONS[kind] }: { kind: WallKind; caption?: string }) {
  const id = useId();
  const top = (x: number) => 46 - swell(kind, x) + 1.6 * Math.sin(x / 7.5);
  const under = (x: number) => 72 - swell(kind, x) * 0.55;
  const thick = (x: number) => (kind === "narrowed" ? 9 * Math.exp(-(((x - 165) / 82) ** 4)) : 0);
  const muscle = (x: number) => 94 - thick(x);
  const patches: [number, number][] = [];
  for (let x = 0; x <= 330; x += 5) {
    if (!sickAt(kind, x)) continue;
    const last = patches.at(-1);
    if (last && last[1] === x - 5) last[1] = x;
    else patches.push([x, x]);
  }
  const glands = Array.from({ length: 27 }, (_, i) => 6 + i * 12.2);
  const cracks: [number, number][] = kind === "inflamed" ? [[76, 104], [108, 88], [252, 90], [280, 112]] : kind === "narrowed" ? [[118, 74], [206, 76]] : [];
  return (
    <figure className={`wall wall-${kind}`}>
      <svg viewBox="0 0 400 140" role="img" aria-label={LABELS[kind]}>
        <defs>
          <clipPath id={`${id}c`}>
            <rect width="330" height="140" rx="10" />
          </clipPath>
          <pattern id={`${id}m`} width="22" height="7" patternUnits="userSpaceOnUse">
            <rect width="22" height="7" fill={C.muscle} />
            <path d="M0 3.5Q5.5 1 11 3.5T22 3.5" fill="none" stroke={C.muscle2} strokeWidth="1.3" />
          </pattern>
        </defs>
        <g clipPath={`url(#${id}c)`}>
          <rect width="330" height="140" fill={C.lumen} />
          <path d={`M${line(top)}V140H0Z`} fill={C.lining} />
          {patches.map(([a, b]) => (
            <path key={a} d={`M${line(top, a, b)}L${line(under, a, b).split("L").reverse().join("L")}Z`} fill={C.sick} opacity=".85" />
          ))}
          {glands.map((x, i) => {
            const sick = sickAt(kind, x);
            // damaged glands are short, bent and fewer
            if (sick && i % 3 === 1) return null;
            const y = top(x);
            const deep = under(x) - 4 - (sick ? 7 + (i % 2) * 3 : 0);
            return <path key={x} d={`M${x} ${y - 1}Q${x + (sick ? 4 : 0)} ${(y + deep) / 2} ${x} ${deep}`} stroke={sick ? "#F7C3BF" : C.gland} strokeWidth={sick ? 3.6 : 3} strokeLinecap="round" fill="none" />;
          })}
          <path d={`M${line(under)}V140H0Z`} fill={C.support} />
          <path d={`M${line(muscle)}V122H0Z`} fill={`url(#${id}m)`} />
          <rect y="122" width="330" height="18" fill={C.outer} />
          {kind === "narrowed" && (
            <>
              <path d={`M${line((x) => 8 + 11 * Math.exp(-(((x - 165) / 82) ** 4)) + 1.4 * Math.sin(x / 8))}V0H0Z`} fill={C.lining} />
              <path d={`M${line((x) => 8 + 11 * Math.exp(-(((x - 165) / 82) ** 4)) + 1.4 * Math.sin(x / 8), 90, 240)}V0H90Z`} fill={C.sick} opacity=".85" />
              {Array.from({ length: 11 }, (_, i) => (
                <path key={i} d={`M${98 + i * 13} ${74 + (i % 3) * 5}q7 -5 14 0t14 0`} stroke="#C98F94" strokeWidth="1.6" fill="none" />
              ))}
            </>
          )}
          {cracks.map(([x, d]) => (
            <path key={x} d={`M${x - 7} ${top(x) - 2}L${x - 2} ${(top(x) + d) / 2}L${x} ${d}L${x + 3} ${(top(x) + d) / 2 - 3}L${x + 8} ${top(x) - 2}Z`} fill={C.ulcer} stroke={C.deep} strokeWidth="1.8" strokeLinejoin="round" />
          ))}
          {kind === "inflamed" &&
            [[64, 84], [92, 108], [120, 100], [244, 104], [268, 84], [292, 92], [96, 130], [262, 130]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="4.2" fill={C.deep} opacity=".55" />)}
          {kind === "fistula" && (
            <>
              <path d="M150 34C160 60 148 82 162 100C172 114 160 126 168 142H186C180 126 190 112 178 98C168 82 178 60 184 34Z" fill={C.ulcer} stroke={C.deep} strokeWidth="2.2" />
              <path d="M178 100C196 92 214 98 214 110C214 122 194 124 184 116Z" fill="#E9D08C" stroke={C.deep} strokeWidth="2.2" />
            </>
          )}
          {kind === "uc" &&
            [18, 58, 104, 143, 196, 240, 289].map((x, i) => <path key={x} d={`M${x} ${top(x) - 2}Q${x + 9 + (i % 3) * 2} ${top(x) + 15} ${x + 20 + (i % 3) * 4} ${top(x + 20) - 2}Z`} fill={C.ulcer} stroke={C.deep} strokeWidth="1.8" />)}
        </g>
        <g fontSize="11.5" fontWeight="600" fill={C.ink}>
          <text x="338" y="28">Inside</text>
          <text x="338" y="62">Lining</text>
          <text x="338" y="87">Support</text>
          <text x="338" y="112">Muscle</text>
          <text x="338" y="135">Outside</text>
        </g>
      </svg>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

/** Three views down the microscope: what a biopsy shows when the camera saw nothing. */
export function Microscope() {
  const id = useId();
  const views = [
    ["Healthy lining", 2, 3],
    ["Lymphocytic: more white blood cells", 13, 3],
    ["Collagenous: a thicker band", 6, 15],
  ] as const;
  return (
    <figure className="wall wall-mc">
      <div className="scope">
        {views.map(([name, cells, band], v) => (
          <div key={name}>
            <svg viewBox="0 0 120 120" role="img" aria-label={name}>
              <defs>
                <clipPath id={`${id}${v}`}>
                  <circle cx="60" cy="60" r="56" />
                </clipPath>
              </defs>
              <g clipPath={`url(#${id}${v})`}>
                <rect width="120" height="120" fill="#FFF9F6" />
                <rect y="30" width="120" height="90" fill="#FADCE4" />
                {Array.from({ length: 13 }, (_, i) => (
                  <g key={i}>
                    <rect x={i * 9.6 - 1} y={28 + Math.sin(i) * 1.5} width="9.6" height="32" rx="3.5" fill="#F2A9BC" stroke="#fff" strokeWidth="1.2" />
                    <ellipse cx={i * 9.6 + 3.8} cy={50} rx="2.7" ry="5" fill="#8A4F86" />
                  </g>
                ))}
                <rect y="60" width="120" height={band} fill="#7FA9CF" />
                {Array.from({ length: cells }, (_, i) => (
                  <circle key={i} cx={8 + ((i * 41.7 + v * 9) % 104)} cy={33 + ((i * i * 5.3 + i * 7) % 24)} r="3.1" fill="#3B2A6B" stroke="#fff" strokeWidth=".8" />
                ))}
                {Array.from({ length: v ? 20 : 7 }, (_, i) => (
                  <circle key={i} cx={6 + ((i * 47.3) % 108)} cy={67 + band + ((i * i * 7.7 + i * 5) % 36)} r="2.9" fill="#5B4689" opacity=".8" />
                ))}
              </g>
              <circle cx="60" cy="60" r="56" fill="none" stroke={C.ink} strokeWidth="4" />
            </svg>
            <span>{name}</span>
          </div>
        ))}
      </div>
      <figcaption>Under the microscope. Dark dots are white blood cells, and the blue band is collagen. Simplified.</figcaption>
    </figure>
  );
}

/** The three forms of Crohn's side by side, with healthy bowel first. */
export const CrohnsTypes = () => (
  <div className="walls">
    {(["healthy", "inflamed", "narrowed", "fistula"] as const).map((k) => (
      <Wall key={k} kind={k} />
    ))}
  </div>
);

/** How far ulcerative colitis reaches, on a simple outline of the large bowel. */
export function ColitisExtent() {
  // from the rectum backwards to the caecum
  const path = "M60 116V100C60 90 76 92 82 84C90 74 92 66 92 54V34C92 22 80 26 60 28S28 22 28 34V76";
  const forms = [
    ["Proctitis", "Only the rectum.", 11],
    ["Left-sided colitis", "Up to the bend near the spleen.", 47],
    ["Extensive or total colitis", "Most or all of the colon.", 100],
  ] as const;
  return (
    <div className="extents">
      {forms.map(([name, where, share]) => (
        <figure key={name}>
          <svg viewBox="0 0 120 124" role="img" aria-label={`${name}: ${where}`}>
            <g fill="none" strokeLinecap="round" strokeLinejoin="round">
              <path d={path} stroke="#E9A7A9" strokeWidth="19" />
              <path d={path} stroke="#FBE1DE" strokeWidth="15.5" />
              <path d={path} pathLength="100" stroke="#C93A52" strokeWidth="15.5" strokeDasharray={`${share} 200`} strokeLinecap="butt" />
            </g>
          </svg>
          <figcaption>
            <strong>{name}</strong>
            {where}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
