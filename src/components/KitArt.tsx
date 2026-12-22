// The drawings of the welcome kit and the professional membership.
const INK = "#1B3A5C";
const ART = {
  booklets: (
    <>
      <path d="M60 24C48 16 30 14 14 16V92C30 90 48 92 60 100C72 92 90 90 106 92V16C90 14 72 16 60 24Z" fill="#fff" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
      <path d="M60 24V100" stroke={INK} strokeWidth="4" />
      <path d="M26 34H46M26 46H48M26 58H42" stroke={INK} strokeWidth="4" strokeLinecap="round" />
      <path d="M84 66s-13-7-13-17a7.5 7.5 0 0 1 13-4 7.5 7.5 0 0 1 13 4c0 10-13 17-13 17z" fill="#E86A7A" />
    </>
  ),
  card: (
    <>
      <rect x="14" y="26" width="92" height="60" rx="8" fill="#fff" stroke={INK} strokeWidth="4" />
      <rect x="14" y="26" width="92" height="18" rx="8" fill="#E86A7A" />
      <path d="M26 58H70M26 70H56" stroke={INK} strokeWidth="5" strokeLinecap="round" />
      <circle cx="88" cy="66" r="9" fill="#FDECEF" stroke={INK} strokeWidth="3" />
    </>
  ),
  key: (
    <>
      <circle cx="38" cy="56" r="20" fill="#FDECEF" stroke={INK} strokeWidth="5" />
      <circle cx="38" cy="56" r="7" fill="#fff" stroke={INK} strokeWidth="4" />
      <path d="M58 56H104V74M88 56V70" stroke={INK} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </>
  ),
  lanyards: (
    <>
      <path d="M36 12L58 62M84 12L62 62" stroke="#E86A7A" strokeWidth="9" strokeLinecap="round" />
      <rect x="40" y="62" width="40" height="42" rx="6" fill="#fff" stroke={INK} strokeWidth="4" />
      <path d="M50 78H70M50 90H64" stroke={INK} strokeWidth="4" strokeLinecap="round" />
    </>
  ),
  pins: (
    <>
      <circle cx="60" cy="56" r="34" fill="#fff" stroke={INK} strokeWidth="5" />
      <path d="M60 74s-18-10-18-23a10 10 0 0 1 18-6 10 10 0 0 1 18 6c0 13-18 23-18 23z" fill="#E86A7A" />
    </>
  ),
  packs: (
    <>
      <path d="M60 14L106 34V82L60 104L14 82V34Z" fill="#fff" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
      <path d="M14 34L60 55L106 34M60 55V104" stroke={INK} strokeWidth="4" strokeLinejoin="round" fill="none" />
      <path d="M37 24L83 45V60" stroke="#E86A7A" strokeWidth="8" strokeLinejoin="round" fill="none" />
      <path d="M36 88s-11-6-11-14a6 6 0 0 1 11-2 6 6 0 0 1 11 6c0 7-11 10-11 10z" fill="#E86A7A" />
    </>
  ),
  calculator: (
    <>
      <rect x="26" y="12" width="68" height="90" rx="10" fill="#fff" stroke={INK} strokeWidth="4" />
      <rect x="37" y="24" width="46" height="18" rx="4" fill="#FDECEF" stroke={INK} strokeWidth="3" />
      <path d="M42 57H46M58 57H62M74 57H78M42 72H46M58 72H62M42 87H46M58 87H62" stroke={INK} strokeWidth="8" strokeLinecap="round" />
      <path d="M76 73V88" stroke="#E86A7A" strokeWidth="9" strokeLinecap="round" />
    </>
  ),
  medicines: (
    <>
      <rect x="30" y="34" width="44" height="68" rx="8" fill="#fff" stroke={INK} strokeWidth="4" />
      <rect x="26" y="16" width="52" height="18" rx="5" fill="#E86A7A" stroke={INK} strokeWidth="4" />
      <path d="M30 54H74V80H30Z" fill="#FDECEF" stroke={INK} strokeWidth="3" />
      <path d="M52 59V75M44 67H60" stroke={INK} strokeWidth="4" strokeLinecap="round" />
      <rect x="80" y="78" width="28" height="16" rx="8" fill="#fff" stroke={INK} strokeWidth="4" />
      <path d="M94 78V94" stroke={INK} strokeWidth="4" />
    </>
  ),
  steps: (
    <>
      <path d="M14 98H38V74H62V50H86V26H108" stroke={INK} strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" fill="none" />
      <path d="M28 52L62 20M62 20H44M62 20V38" stroke="#E86A7A" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <circle cx="97" cy="12" r="6" fill="#E86A7A" />
    </>
  ),
  risk: (
    <>
      <rect x="14" y="16" width="92" height="82" rx="10" fill="#fff" stroke={INK} strokeWidth="4" />
      <path d="M32 80V62M52 80V44M72 80V54M92 80V34" stroke={INK} strokeWidth="9" strokeLinecap="round" />
      <path d="M52 80V44" stroke="#E86A7A" strokeWidth="9" strokeLinecap="round" />
    </>
  ),
};

export type ArtName = keyof typeof ART;

export function Art({ name }: { name: ArtName }) {
  return (
    <svg viewBox="0 0 120 112" aria-hidden="true">
      {ART[name]}
    </svg>
  );
}
