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

function Person({ i, x, y }: { i: number; x: number; y: number }) {
  const skin = SKIN[(i * 5 + (i >> 2)) % SKIN.length];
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
        {i % 7 === 3 && <path d="M15 68s-7-4-7-9.5a4 4 0 0 1 7-2.5 4 4 0 0 1 7 2.5c0 5.5-7 9.5-7 9.5z" fill={top === "#E86A7A" ? "#fff" : "#E86A7A"} />}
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
