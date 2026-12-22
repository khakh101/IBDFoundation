// What a new member receives, drawn rather than photographed until the real things exist.
const INK = "#1B3A5C";
const ITEMS = [
  {
    name: "Membership card",
    text: "On the back it asks staff to let you use a toilet urgently. Shops and cafés do not have to agree, but many do.",
    art: (
      <>
        <rect x="14" y="26" width="92" height="60" rx="8" fill="#fff" stroke={INK} strokeWidth="4" />
        <rect x="14" y="26" width="92" height="18" rx="8" fill="#E86A7A" />
        <path d="M26 58H70M26 70H56" stroke={INK} strokeWidth="5" strokeLinecap="round" />
        <circle cx="88" cy="66" r="9" fill="#FDECEF" stroke={INK} strokeWidth="3" />
      </>
    ),
  },
  {
    name: "Radar key",
    text: "Opens locked accessible toilets across the UK that are part of the National Key Scheme.",
    art: (
      <>
        <circle cx="38" cy="56" r="20" fill="#FDECEF" stroke={INK} strokeWidth="5" />
        <circle cx="38" cy="56" r="7" fill="#fff" stroke={INK} strokeWidth="4" />
        <path d="M58 56H104V74M88 56V70" stroke={INK} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </>
    ),
  },
  {
    name: "Lanyard",
    text: "Keeps the card to hand when there is no time to look for it.",
    art: (
      <>
        <path d="M36 12L58 62M84 12L62 62" stroke="#E86A7A" strokeWidth="9" strokeLinecap="round" />
        <rect x="40" y="62" width="40" height="42" rx="6" fill="#fff" stroke={INK} strokeWidth="4" />
        <path d="M50 78H70M50 90H64" stroke={INK} strokeWidth="4" strokeLinecap="round" />
      </>
    ),
  },
  {
    name: "Pin",
    text: "A small sign for those who know, and a way to start a conversation if you want one.",
    art: (
      <>
        <circle cx="60" cy="56" r="34" fill="#fff" stroke={INK} strokeWidth="5" />
        <path d="M60 74s-18-10-18-23a10 10 0 0 1 18-6 10 10 0 0 1 18 6c0 13-18 23-18 23z" fill="#E86A7A" />
      </>
    ),
  },
];

export function WelcomeKit() {
  return (
    <section className="kit" aria-labelledby="kit-t">
      <h2 id="kit-t">Your welcome kit</h2>
      <ul>
        {ITEMS.map((i) => (
          <li key={i.name}>
            <svg viewBox="0 0 120 112" aria-hidden="true">
              {i.art}
            </svg>
            <h3>{i.name}</h3>
            <p>{i.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
