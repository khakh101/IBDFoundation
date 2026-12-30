// What a new member receives, drawn rather than photographed until the real things exist.
import { Art, type ArtName } from "./KitArt";

type Item = { name: string; text: string; art: ArtName };
const LANYARD: Item = { name: "Lanyard", text: "Keeps your card to hand when there is no time to look for it.", art: "lanyards" };
const PIN: Item = { name: "Pin", text: "A small sign for those who know, and a way to start a conversation if you want one.", art: "pins" };
const KITS: { who: string; items: Item[] }[] = [
  {
    who: "If you have IBD",
    items: [
      { name: "Toilet card", text: "It asks staff to let you use a toilet urgently. Shops and cafés do not have to agree, but many do.", art: "card" },
      { name: "Radar key", text: "Opens locked accessible toilets across the UK that are part of the National Key Scheme.", art: "key" },
      { name: "Booklet", text: "Small, in A5, with the essentials: your condition, your medicines, the danger signs and who to call.", art: "booklets" },
      LANYARD,
      PIN,
    ],
  },
  {
    who: "If you do not have IBD",
    items: [{ name: "Member card", text: "A simple card with your name. It shows that you stand beside people with IBD.", art: "member" }, LANYARD, PIN],
  },
];

const FUNDRAISER: Item[] = [
  { name: "A T-shirt", text: "To wear on the day. Tell us your size.", art: "shirt" },
  { name: "Posters", text: "With space for your date, place and time.", art: "posters" },
  { name: "Bunting and balloons", text: "To make a kitchen, a pub or a school hall look the part.", art: "bunting" },
  { name: "Leaflets and booklets", text: "So that people know what IBD is and why it matters.", art: "booklets" },
  { name: "Pins and lanyards", text: "A small thank you for your helpers.", art: "pins" },
];

const ONLINE: Item[] = [
  { name: "Leaflets and charts", text: "PDFs to type into or print: a leaflet on your condition, stool charts, a flare plan, an emergency card and more.", art: "booklets" },
  { name: "Medicines, explained", text: "How to take yours, what not to mix with it, and what to do about a missed dose.", art: "medicines" },
  { name: "Stool diary", text: "Tap a day in the calendar and note each visit. See your month at a glance, and print it.", art: "diary" },
  { name: "BMI and weight tracker", text: "Save your weight and see how much you have lost or gained, and when to tell your team.", art: "weight" },
  { name: "Foods and vitamins", text: "Iron, B12, vitamin D and more: where to find them.", art: "food" },
  { name: "Live chat", text: "Write to our volunteers. If nobody is there, we email you when there is an answer.", art: "chat" },
  { name: "Card on your phone", text: "Your card in one tap. For people with IBD it asks for a toilet.", art: "phone" },
  { name: "Appointment planner", text: "Your questions in one list, ready for the day.", art: "planner" },
  { name: "Letter of support", text: "For a Blue Badge, PIP, work or school.", art: "letter" },
  { name: "Events and newsletter", text: "Talks and meet-ups, and news that fits why you joined.", art: "events" },
];

const PROFESSIONAL: Item[] = [
  { name: "Packs for your patients", text: "Order IBD kits, booklets, lanyards and pins to hand out, free of charge. As many as you need, while stocks last.", art: "packs" },
  { name: "Leaflets to hand out", text: "Our patient leaflets and charts as PDFs. Type your team's numbers in once, then email or print them.", art: "diary" },
  { name: "Score calculators", text: "Mayo, UCEIS, Harvey-Bradshaw, CDAI, SES-CD and more. Each shows its sums.", art: "calculator" },
  { name: "A page for each medicine", text: "Doses, time to response, side effects with their figures, pregnancy, and the checks before and during treatment.", art: "medicines" },
  { name: "Treatment steps", text: "European (ECCO) and British (BSG) guidelines side by side.", art: "steps" },
  { name: "Risk figures", text: "Absolute numbers, to decide together with your patient.", art: "risk" },
  { name: "Screening and monitoring", text: "What to check before a treatment starts, and while it runs.", art: "planner" },
  { name: "Pages for your patient", text: "Sorted by the moment they need them, from diagnosis to surgery.", art: "booklets" },
  { name: "References you can check", text: "Every page ends with its sources, most of them in PubMed.", art: "letter" },
  { name: "Newsletter for professionals", text: "News for your work, separate from what patients get.", art: "events" },
];

export const FundraisePack = () => <Kit id="kit-fund" title="What we send you, for free" text="Pick what suits your plan. We send what we have in stock, and tell you if something is missing." items={FUNDRAISER} />;

export const WelcomeKit = () => (
  <>
    <section className="kit" aria-labelledby="kit-post">
      <h2 id="kit-post">By post: your IBD kit</h2>
      <p>Family, friends, carers and supporters get one too.</p>
      {KITS.map((k) => (
        <div key={k.who} className="kit-who">
          <h3>{k.who}</h3>
          <Items items={k.items} tag="h4" />
        </div>
      ))}
    </section>
    <Kit id="kit-online" title="Online: in your account" text="You can save your diary, weights, medicines and questions to your account, so that you do not lose them." items={ONLINE} />
  </>
);
export const ProKit = () => <Kit id="kit-pro" title="What you receive" items={PROFESSIONAL} />;

function Kit({ id, title, text, items }: { id: string; title: string; text?: string; items: Item[] }) {
  return (
    <section className="kit" aria-labelledby={id}>
      <h2 id={id}>{title}</h2>
      {text && <p>{text}</p>}
      <Items items={items} />
    </section>
  );
}

function Items({ items, tag: Name = "h3" }: { items: Item[]; tag?: "h3" | "h4" }) {
  return (
    <ul>
      {items.map((i) => (
        <li key={i.name}>
          <Art name={i.art} />
          <Name>{i.name}</Name>
          <p>{i.text}</p>
        </li>
      ))}
    </ul>
  );
}
