// The drawings of the IBD kit and the professional membership.
const INK = "#1B3A5C";
const ART = {
  server: (
    <>
      <path d="M34 72A20 20 0 0 1 32 32 28 28 0 0 1 84 30 21 21 0 0 1 88 72Z" fill="#FDECEF" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
      <path d="M60 63s-14-8-14-18a8 8 0 0 1 14-5 8 8 0 0 1 14 5c0 10-14 18-14 18z" fill="#E86A7A" />
      <rect x="22" y="80" width="76" height="24" rx="7" fill="#fff" stroke={INK} strokeWidth="4" />
      <path d="M35 92H36M47 92H48" stroke="#E86A7A" strokeWidth="7" strokeLinecap="round" />
      <path d="M64 92H86" stroke={INK} strokeWidth="4" strokeLinecap="round" />
    </>
  ),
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
  member: (
    <>
      <rect x="8" y="24" width="104" height="72" rx="10" fill="#fff" stroke={INK} strokeWidth="4" />
      <path d="M8 44V34A10 10 0 0 1 18 24H102A10 10 0 0 1 112 34V44Z" fill={INK} />
      <path d="M22 62H58M22 78H48" stroke={INK} strokeWidth="4" strokeLinecap="round" />
      <path d="M86 86s-16-9-16-20a9 9 0 0 1 16-5 9 9 0 0 1 16 5c0 11-16 20-16 20z" fill="#E86A7A" />
    </>
  ),
  shirt: (
    <>
      <path d="M42 16L14 30 22 54 34 49V104H86V49L98 54 106 30 78 16C74 28 46 28 42 16Z" fill="#FDECEF" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
      <path d="M60 82s-15-8-15-20a8.5 8.5 0 0 1 15-5 8.5 8.5 0 0 1 15 5c0 12-15 20-15 20z" fill="#E86A7A" />
    </>
  ),
  posters: (
    <>
      <rect x="40" y="12" width="62" height="86" rx="5" transform="rotate(7 71 55)" fill="#FDECEF" stroke={INK} strokeWidth="4" />
      <rect x="18" y="18" width="62" height="86" rx="5" fill="#fff" stroke={INK} strokeWidth="4" />
      <path d="M49 62s-13-7-13-17a7.5 7.5 0 0 1 13-4 7.5 7.5 0 0 1 13 4c0 10-13 17-13 17z" fill="#E86A7A" />
      <path d="M30 76H68M36 88H62" stroke={INK} strokeWidth="4" strokeLinecap="round" />
    </>
  ),
  bunting: (
    <>
      <path d="M18 38L42 45 25 72Z" fill="#E86A7A" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
      <path d="M48 46L72 46 60 76Z" fill="#fff" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
      <path d="M78 45L102 38 95 72Z" fill="#E86A7A" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
      <path d="M6 32Q60 62 114 32" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
    </>
  ),
  balloons: (
    <>
      <path d="M42 66Q50 88 60 106M80 58Q70 86 60 106" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="42" cy="40" rx="21" ry="26" fill="#E86A7A" stroke={INK} strokeWidth="4" />
      <ellipse cx="80" cy="34" rx="19" ry="24" fill="#FDECEF" stroke={INK} strokeWidth="4" />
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
  diary: (
    <>
      <rect x="14" y="20" width="92" height="82" rx="10" fill="#fff" stroke={INK} strokeWidth="4" />
      <path d="M14 42V30A10 10 0 0 1 24 20H96A10 10 0 0 1 106 30V42Z" fill="#E86A7A" stroke={INK} strokeWidth="4" />
      <path d="M36 12V28M84 12V28" stroke={INK} strokeWidth="6" strokeLinecap="round" />
      <path d="M32 58H36M50 58H54M68 58H72M86 58H90M32 74H36M50 74H54M86 74H90M32 90H36M50 90H54" stroke={INK} strokeWidth="7" strokeLinecap="round" />
      <circle cx="70" cy="75" r="9" fill="#E86A7A" stroke={INK} strokeWidth="3" />
    </>
  ),
  weight: (
    <>
      <rect x="16" y="14" width="88" height="88" rx="18" fill="#fff" stroke={INK} strokeWidth="4" />
      <path d="M32 58A28 28 0 0 1 88 58Z" fill="#FDECEF" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
      <path d="M60 56L73 38" stroke="#E86A7A" strokeWidth="6" strokeLinecap="round" />
      <path d="M44 82H76" stroke={INK} strokeWidth="5" strokeLinecap="round" />
    </>
  ),
  food: (
    <>
      <path d="M12 58H108A48 40 0 0 1 12 58Z" fill="#fff" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
      <circle cx="44" cy="42" r="16" fill="#E86A7A" stroke={INK} strokeWidth="4" />
      <path d="M44 26Q46 16 54 14M66 57Q66 26 96 24Q98 50 76 57" fill="#FDECEF" stroke={INK} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  chat: (
    <>
      <path d="M22 16H78A10 10 0 0 1 88 26V54A10 10 0 0 1 78 64H42L24 78V64A10 10 0 0 1 12 54V26A10 10 0 0 1 22 16Z" fill="#fff" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
      <path d="M28 34H70M28 47H56" stroke={INK} strokeWidth="5" strokeLinecap="round" />
      <path d="M86 102s-20-12-20-26a11 11 0 0 1 20-6 11 11 0 0 1 20 6c0 14-20 26-20 26z" fill="#E86A7A" stroke="#fff" strokeWidth="4" />
    </>
  ),
  phone: (
    <>
      <rect x="34" y="8" width="52" height="96" rx="10" fill="#fff" stroke={INK} strokeWidth="4" />
      <rect x="42" y="30" width="36" height="28" rx="4" fill="#FDECEF" stroke={INK} strokeWidth="3" />
      <path d="M42 36H78" stroke="#E86A7A" strokeWidth="7" />
      <path d="M48 48H64M54 92H66" stroke={INK} strokeWidth="4" strokeLinecap="round" />
    </>
  ),
  planner: (
    <>
      <rect x="22" y="16" width="76" height="88" rx="8" fill="#fff" stroke={INK} strokeWidth="4" />
      <rect x="44" y="8" width="32" height="16" rx="5" fill="#E86A7A" stroke={INK} strokeWidth="4" />
      <path d="M34 44L39 49L48 38M34 66L39 71L48 60" stroke="#E86A7A" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M58 44H86M58 66H86M36 88H86" stroke={INK} strokeWidth="4" strokeLinecap="round" />
    </>
  ),
  letter: (
    <>
      <path d="M24 10H78L98 30V102H24Z" fill="#fff" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
      <path d="M78 10V30H98" fill="#FDECEF" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
      <path d="M36 42H84M36 55H84M36 68H64" stroke={INK} strokeWidth="4" strokeLinecap="round" />
      <path d="M40 90Q50 76 56 88T80 84" stroke="#E86A7A" strokeWidth="5" strokeLinecap="round" fill="none" />
    </>
  ),
  events: (
    <>
      <rect x="12" y="26" width="96" height="66" rx="8" fill="#fff" stroke={INK} strokeWidth="4" />
      <path d="M14 32L60 66L106 32" stroke={INK} strokeWidth="4" strokeLinejoin="round" fill="#FDECEF" />
      <circle cx="98" cy="26" r="13" fill="#E86A7A" stroke="#fff" strokeWidth="4" />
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
