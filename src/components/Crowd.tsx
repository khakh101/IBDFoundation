// 66 drawn people: one for everyone who is diagnosed with IBD in the UK on an average day.
const INK = "#1B3A5C";
const SKIN = ["#F6D7C3", "#8D5A3B", "#EBBE9B", "#C98F66", "#5C3A28", "#F1CBB0", "#A9714B"];
const HAIR = ["#2B2320", "#6B4226", "#C9A063", "#1F1A1A", "#A9A9AE", "#8E3B2A", "#3B2A20", "#DAD7D2"];
const TOP = ["#E86A7A", "#1B3A5C", "#F3A9B3", "#FFFFFF", "#6F8FB0", "#F7CDD3", "#B9CBDD"];
const ROWS = [9, 10, 9, 10, 9, 10, 9];
const GAP = 64;
const LINE = 62;

/** Behind the head, and over it. */
const STYLES: ((c: string) => [React.ReactNode, React.ReactNode])[] = [
  // short
  (c) => [null, <path key="h" d="M-15 12C-17-8 17-8 15 12C11 3 5 1-3 2C-9 3-13 6-15 12Z" fill={c} />],
  // long
  (c) => [<path key="b" d="M-18 40C-22 4-16-8 0-8S22 4 18 40Z" fill={c} />, <path key="h" d="M-14 10C-14-6 14-8 14 10C8 6 2 3-2 0C-5 5-10 8-14 10Z" fill={c} />],
  // curly
  (c) => [<g key="b" fill={c}><circle cx="-12" cy="5" r="10" /><circle cx="12" cy="5" r="10" /><circle cx="-5" cy="-5" r="11" /><circle cx="6" cy="-5" r="11" /></g>, null],
  // bun
  (c) => [<circle key="b" cx="0" cy="-11" r="8" fill={c} />, <path key="h" d="M-15 12C-17-8 17-8 15 12C10 1-10 1-15 12Z" fill={c} />],
  // bob
  (c) => [<path key="b" d="M-18 26C-21-2-14-9 0-9S21-2 18 26Z" fill={c} />, <path key="h" d="M-14 9C-13-5 13-5 14 9C6 5-6 5-14 9Z" fill={c} />],
  // hardly any, with a beard
  (c) => [null, <path key="h" d="M-14 15C-13 34 13 34 14 15C11 21 6 20 0 20S-11 21-14 15Z" fill={c} />],
];
const SCARF = ["#6F8FB0", "#E86A7A"];

const skinOf = (i: number) => SKIN[(i * 5 + (i >> 2)) % SKIN.length];

function Person({ i, x, y, children }: { i: number; x: number; y: number; /** what they hold */ children?: React.ReactNode }) {
  const skin = skinOf(i);
  const top = TOP[(i * 3 + (i >> 3)) % TOP.length];
  const scarf = i % 13 === 5;
  const [behind, over] = STYLES[(i * 7 + (i >> 2)) % STYLES.length](HAIR[(i * 3 + (i >> 1)) % HAIR.length]);
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="crowd-one" style={{ "--i": (i * 29) % 66 } as React.CSSProperties}>
        {!scarf && behind}
        <path d="M-31 92V60C-31 42-15 37 0 37S31 42 31 60V92Z" fill={top} stroke={INK} strokeWidth="2.5" />
        <path d="M-7 24H7V38C4 43-4 43-7 38Z" fill={skin} />
        {scarf && <path d="M-19 44C-24 4-16-9 0-9S24 4 19 44C8 52-8 52-19 44Z" fill={SCARF[(i >> 3) % 2]} />}
        <ellipse cx="0" cy="13" rx={scarf ? 12 : 14} ry={scarf ? 14 : 16} fill={skin} />
        {!scarf && over}
        <g stroke={INK} strokeWidth="2" strokeLinecap="round" fill="none">
          <path d="M-5.5 12V13.5M5.5 12V13.5" strokeWidth="2.6" />
          <path d="M-4.5 20Q0 24 4.5 20" />
          {i % 6 === 2 && <path d="M-10 13a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0-9 0M1 13a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0-9 0" strokeWidth="1.5" />}
        </g>
        {children}
        {!children && i % 7 === 3 && <path d="M15 68s-7-4-7-9.5a4 4 0 0 1 7-2.5 4 4 0 0 1 7 2.5c0 5.5-7 9.5-7 9.5z" fill={top === "#E86A7A" ? "#fff" : "#E86A7A"} />}
      </g>
    </g>
  );
}

export function Crowd({ label }: { label: string }) {
  let i = 0;
  return (
    <svg className="crowd" viewBox={`0 0 ${GAP * 10} ${LINE * 7 + 34}`} role="img" aria-label={label}>
      {ROWS.map((n, row) => Array.from({ length: n }, (_, k) => <Person key={`${row}-${k}`} i={i++} x={GAP * (k + (n === 10 ? 0.5 : 1))} y={row * LINE + 24} />))}
    </svg>
  );
}

const HEART = "M0 14S-15 5-15-5A8 8 0 0 1 0-9 8 8 0 0 1 15-5C15 5 0 14 0 14Z";
const line = { stroke: INK, strokeWidth: 2.5, strokeLinejoin: "round", strokeLinecap: "round" } as const;
/** Things to hold in front of the chest, around the point 0, 66. */
const HOLD: Record<string, { hands: [number, number]; art: React.ReactNode }> = {
  cake: {
    hands: [24, 80],
    art: (
      <g {...line}>
        <path d="M-20 77V59C-20 53 20 53 20 59V77Z" fill="#fff" />
        <path d="M-20 60C-20 53 20 53 20 60V65C16 71 12 63 7 67S-3 71-8 66-17 70-20 66Z" fill="#E86A7A" />
        <path d="M0 54V44" />
        <path d="M0 43C-4 39 0 36 0 33 3 36 4 40 0 43Z" fill="#F4C95D" strokeWidth="1.8" />
        <path d="M-27 78H27" strokeWidth="4" />
      </g>
    ),
  },
  parcel: {
    hands: [25, 72],
    art: (
      <g {...line}>
        <path d="M-23 54H23V88H-23Z" fill="#E9C9A3" />
        <path d="M-23 54L-17 47H17L23 54Z" fill="#F6DFC4" />
        <path d="M0 80s-9-5-9-11.5a5 5 0 0 1 9-3 5 5 0 0 1 9 3C9 75 0 80 0 80Z" fill="#E86A7A" stroke="none" />
      </g>
    ),
  },
  bib: {
    hands: [0, 0],
    art: (
      <g {...line}>
        <rect x="-18" y="52" width="36" height="25" rx="3" fill="#fff" />
        <text x="0" y="71" textAnchor="middle" fontFamily="var(--font-head)" fontWeight="800" fontSize="19" fill={INK} stroke="none">
          66
        </text>
      </g>
    ),
  },
  poster: {
    hands: [25, 66],
    art: (
      <g {...line}>
        <rect x="-23" y="47" width="46" height="44" rx="3" fill="#fff" />
        <path transform="translate(0 64) scale(.72)" d={HEART} fill="#E86A7A" stroke="none" />
        <path d="M-13 82H13" />
      </g>
    ),
  },
  tea: {
    hands: [13, 70],
    art: (
      <g {...line}>
        <path d="M11 62C21 60 21 75 10 74" fill="none" />
        <path d="M-12 57H12V72C12 80-12 80-12 72Z" fill="#fff" />
        <path d="M-5 51C-8 47-2 46-5 41M5 51C2 47 8 46 5 41" fill="none" strokeWidth="2" />
      </g>
    ),
  },
  balloon: {
    hands: [0, 0],
    art: (
      <g {...line}>
        <path d="M22 70C34 50 26 20 36-14" fill="none" strokeWidth="1.8" />
        <path transform="translate(37 -34) scale(1.35)" d={HEART} fill="#E86A7A" />
      </g>
    ),
  },
};

/** Which card each of them belongs to: they wave when it is pointed at. */
const FRONT: [number, keyof typeof HOLD, string][] = [
  [3, "tea", "join"], [16, "bib", "fund"], [30, "balloon", "fund"], [12, "parcel", "gift"], [21, "cake", "fund"],
  [40, "parcel", "gift"], [8, "cake", "fund"], [26, "tea", "join"], [35, "poster", "fund"], [46, "bib", "fund"],
];

/** A row of helpers with one free place in the middle: the reader's. */
export function NextCrowd({ label, you, view = "0 0 1240 232" }: { label: string; /** without it, somebody stands there already */ you?: string; view?: string }) {
  return (
    <svg className="next-crowd" viewBox={view} preserveAspectRatio="xMidYMax slice" role="img" aria-label={label}>
      <g className="next-back">
        {Array.from({ length: 12 }, (_, k) => k !== 5 && k !== 6 && <Person key={k} i={48 + k} x={0} y={0} />).map((p, k) => p && <g key={k} transform={`translate(${48 + k * 104} 62) scale(1.32)`}>{p}</g>)}
      </g>
      {FRONT.map(([i, what, group], k) => {
        const { hands: [hx, hy], art } = HOLD[what];
        return (
          <g key={i} transform={`translate(${100 + (k + +(k > 4)) * 104} 100) scale(1.5)`}>
            <g className={`next-one next-${group}`}>
              <Person i={i} x={0} y={0}>
                {art}
                {hx > 0 && [-hx, hx].map((x) => <circle key={x} cx={x} cy={hy} r="5" fill={skinOf(i)} stroke={INK} strokeWidth="2" />)}
              </Person>
            </g>
          </g>
        );
      })}
      {!you && (
        <g transform="translate(620 100) scale(1.5)">
          <Person i={5} x={0} y={0}>
            {HOLD.poster.art}
            {[-25, 25].map((x) => <circle key={x} cx={x} cy={66} r="5" fill={skinOf(5)} stroke={INK} strokeWidth="2" />)}
          </Person>
        </g>
      )}
      {you && <g className="next-you" transform="translate(620 100) scale(1.5)">
        <path d="M-31 92V60C-31 46-20 39-9 37.500C-22 28-18-3 0-3S22 28 9 37.500C20 39 31 46 31 60V92Z" />
        <path className="next-heart" transform="translate(0 66)" d={HEART} />
        <text x="0" y="-13" textAnchor="middle">
          {you}
        </text>
      </g>}
    </svg>
  );
}
