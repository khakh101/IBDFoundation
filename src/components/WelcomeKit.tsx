// What a new member receives, drawn rather than photographed until the real things exist.
import { Art, type ArtName } from "./KitArt";

type Item = { name: string; text: string; art: ArtName };
const PATIENT: Item[] = [
  {
    name: "What you need to know",
    text: "A small A5 booklet with the essentials: your condition, your medicines, the danger signs and who to call. Members can also read and print it online.",
    art: "booklets",
  },
  {
    name: "Toilet card, if you have IBD",
    text: "It asks staff to let you use a toilet urgently. Shops and cafés do not have to agree, but many do.",
    art: "card",
  },
  {
    name: "Radar key",
    text: "Opens locked accessible toilets across the UK that are part of the National Key Scheme.",
    art: "key",
  },
  {
    name: "Lanyard",
    text: "Keeps your card or key to hand when there is no time to look for it.",
    art: "lanyards",
  },
  {
    name: "Pin",
    text: "A small sign for those who know, and a way to start a conversation if you want one.",
    art: "pins",
  },
];

const PROFESSIONAL: Item[] = [
  { name: "Packs for your patients", text: "Order welcome kits, booklets, lanyards and pins to hand out, free of charge. As many as you need, while stocks last.", art: "packs" },
  { name: "Score calculators", text: "Mayo, UCEIS, Harvey-Bradshaw, CDAI, SES-CD and more. Each shows its sums.", art: "calculator" },
  { name: "A page for each medicine", text: "Doses, time to response, side effects with their figures, pregnancy, and the checks before and during treatment.", art: "medicines" },
  { name: "Treatment steps", text: "European (ECCO) and British (BSG) guidelines side by side.", art: "steps" },
  { name: "Risk figures", text: "Absolute numbers, to decide together with your patient.", art: "risk" },
];

export const WelcomeKit = () => <Kit title="Your welcome kit" items={PATIENT} />;
export const ProKit = () => <Kit title="What you receive" items={PROFESSIONAL} />;

function Kit({ title, items }: { title: string; items: Item[] }) {
  return (
    <section className="kit" aria-labelledby="kit-t">
      <h2 id="kit-t">{title}</h2>
      <ul>
        {items.map((i) => (
          <li key={i.name}>
            <Art name={i.art} />
            <h3>{i.name}</h3>
            <p>{i.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
