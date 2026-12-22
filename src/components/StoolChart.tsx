// The seven stool forms of the Bristol scale, drawn and described by us.
const INK = "#1B3A5C", FILL = "#E86A7A", SOFT = "#F6B9C1";
const log = "M16 24C30 16 40 30 52 23S74 18 82 23";

export const FORMS = [
  { name: "Hard little balls", text: "Dry, separate, hard to pass", art: <g fill={FILL} stroke={INK} strokeWidth="3">{[[18, 27, 8], [37, 18, 7], [52, 30, 8], [69, 19, 7], [83, 30, 6]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} />)}</g> },
  { name: "Lumpy log", text: "Balls pressed together", art: <path d="M12 24C10 12 24 9 29 15C33 7 46 8 49 15C54 8 67 9 69 16C78 11 88 16 86 25C87 35 75 38 69 33C65 40 53 40 49 34C44 40 32 40 29 33C22 38 11 34 12 24ZM29 15L31 22M49 15L48 23M69 16L67 23" fill={FILL} stroke={INK} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" /> },
  { name: "Log with cracks", text: "Firm, with lines on the outside", art: <g><rect x="11" y="13" width="76" height="22" rx="11" fill={FILL} stroke={INK} strokeWidth="3" /><path d="M27 14L31 20L28 24M46 34L43 28L47 24M62 14L65 21M75 33L72 27" stroke={INK} strokeWidth="2.5" strokeLinecap="round" fill="none" /></g> },
  { name: "Smooth and soft", text: "Holds its shape, passes easily", art: <g fill="none" strokeLinecap="round"><path d={log} stroke={INK} strokeWidth="20" /><path d={log} stroke={FILL} strokeWidth="14" /></g> },
  { name: "Soft pieces", text: "Small blobs with clear edges", art: <g fill={FILL} stroke={INK} strokeWidth="3"><ellipse cx="23" cy="26" rx="13" ry="9" /><ellipse cx="50" cy="19" rx="12" ry="8" /><ellipse cx="75" cy="28" rx="13" ry="9" /></g> },
  { name: "Mushy", text: "Fluffy pieces, ragged edges", art: <path d="M12 28L17 22L15 16L24 17L29 11L35 16L43 11L48 17L57 12L61 18L71 14L74 20L84 21L81 27L87 32L77 34L72 39L65 34L56 38L50 33L41 38L35 34L25 38L21 32Z" fill={SOFT} stroke={INK} strokeWidth="3" strokeLinejoin="round" /> },
  { name: "Liquid", text: "Water, no solid pieces", art: <g fill="#FDECEF" stroke={INK} strokeWidth="3" strokeLinejoin="round"><path d="M9 32C9 25 24 27 32 25C44 21 58 27 68 25C80 23 90 28 88 33C86 40 66 40 48 40S9 40 9 32Z" /><path d="M34 6C39 12 40 15 34 17C28 15 29 12 34 6ZM60 4C65 10 66 13 60 15C54 13 55 10 60 4Z" /></g> },
];

export function StoolArt({ type }: { type: number }) {
  return (
    <svg className="stool-art" viewBox="0 0 98 46" aria-hidden="true">
      {FORMS[type - 1].art}
    </svg>
  );
}

const BANDS = [
  { name: "Slow", text: "It stayed in the bowel for a long time and dried out.", from: 1, to: 2 },
  { name: "Usual", text: "What most people aim for.", from: 3, to: 5 },
  { name: "Fast", text: "It passed quickly, so the water stayed in.", from: 6, to: 7 },
];

export function StoolChart() {
  return (
    <div className="stool-chart">
      {BANDS.map((b) => (
        <section key={b.name} aria-labelledby={`band-${b.from}`}>
          <h3 id={`band-${b.from}`}>
            {b.name} <small>{b.text}</small>
          </h3>
          <ol start={b.from}>
            {FORMS.slice(b.from - 1, b.to).map((f, i) => (
              <li key={f.name}>
                <span className="stool-no">
                  <span className="sr-only">Type </span>
                  {b.from + i}
                </span>
                <StoolArt type={b.from + i} />
                <div>
                  <strong>{f.name}</strong>
                  <span>{f.text}</span>
                </div>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}
