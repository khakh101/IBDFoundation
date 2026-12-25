// The free leaflets and charts, laid out for A4. Every <F> becomes a field that people can type into.
import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import data from "../../content/leaflets/leaflets.json";
import { FORMS, StoolArt } from "../../src/components/StoolChart";

type Leaflet = (typeof data.leaflets)[number];
const F = ({ n, area, w }: { n: string; area?: boolean; w?: string }) => <span className={area ? "f area" : "f"} data-f={n} style={w ? { width: w } : undefined} />;
const Line = ({ label, n = label }: { label: string; n?: string }) => (
  <div className="line">
    <span>{label}</span>
    <F n={n} />
  </div>
);
const List = ({ items }: { items: string[] }) => <ul>{items.map((i) => <li key={i}>{i}</li>)}</ul>;
const days = (n: number, from = 1) => Array.from({ length: n }, (_, i) => i + from);

function Page({ title, lead, wide, tight, children, at, of }: { title: string; lead?: ReactNode; wide?: boolean; tight?: boolean; children: ReactNode; at?: number; of?: number }) {
  return (
    <section className={`sheet${wide ? " wide" : ""}${tight ? " tight" : ""}`}>
      <header>
        {/* eslint-disable-next-line @next/next/no-img-element -- this is print, not a web page */}
        <img src="logo" alt="IBD Foundation" />
        <div>
          <h1>{title}</h1>
          {lead && <p>{lead}</p>}
        </div>
      </header>
      <main>{children}</main>
      <footer>
        <span>ibdfoundation.com{of ? ` · Page ${at} of ${of}` : ""}</span>
        <span>
          {data.status === "reviewed" ? "" : "Draft, awaiting medical review. "}
          Version {data.version}. General information. It does not replace the advice of your own team.
        </span>
      </footer>
    </section>
  );
}

const Numbers = () => (
  <div className="numbers">
    <p>
      <strong>999</strong> Emergency, or go to A&amp;E
    </p>
    <p>
      <strong>111</strong> Urgent advice, day and night. In Northern Ireland, call your GP or GP out of hours
    </p>
    <p>
      <strong>116 123</strong> Samaritans, free, day and night, if you are struggling
    </p>
  </div>
);
const Team = () => (
  <div className="box team">
    <h2>My team</h2>
    <Line label="IBD nurse" />
    <Line label="Nurse line" />
    <Line label="Nurse email" />
    <Line label="Consultant" />
    <Line label="Hospital" />
    <Line label="Hospital number" />
    <Line label="GP and phone" />
  </div>
);
const Me = () => (
  <div className="me">
    <Line label="Name" />
    <Line label="Date of birth" />
    <Line label="NHS or CHI number" />
  </div>
);

const Condition = ({ l }: { l: Leaflet }) => (
  <>
    <Page title={l.title} lead={l.lead} at={1} of={2}>
      <div className="two">
        <div>
          <h2>What it is</h2>
          {l.what.map((w) => <p key={w}>{w}</p>)}
        </div>
        <div className="box">
          <h2>What you may notice</h2>
          <List items={l.notice} />
        </div>
      </div>
      <h2>Your medicines</h2>
      <p>Treatment first calms a flare, then keeps it away. You will not need all of these. Tick yours with your team.</p>
      <table className="meds">
        <thead>
          <tr>
            <th scope="col">Mine</th>
            <th scope="col">Medicine</th>
            <th scope="col">What it does</th>
            <th scope="col">Good to know</th>
          </tr>
        </thead>
        <tbody>
          {l.meds.map(([name, use, know]) => (
            <tr key={name}>
              <td>
                <span className="tick" data-c={`I take: ${name}`} />
              </td>
              <th scope="row">{name}</th>
              <td>{use}</td>
              <td>{know}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>{l.also}</p>
      <p>
        <strong>Do not stop a medicine on your own.</strong> Call your team first. An untreated flare is often the bigger risk.
      </p>
      <div className="box grow">
        <h2>My notes: since when I have it, where it is, what I want to ask</h2>
        <F n="My notes" area />
      </div>
    </Page>
    <Page title={l.title} lead="When to get help, and who to call." at={2} of={2}>
      <div className="two">
        <div className="red">
          <h2>Call 999 or go to A&amp;E</h2>
          <List items={l.red} />
        </div>
        <div className="amber">
          <h2>Call your team, GP or 111 the same day</h2>
          <List items={l.same} />
        </div>
      </div>
      <Numbers />
      <div className="two">
        <Team />
        <div>
          <h2>Staying well</h2>
          <List items={l.well} />
          <h2>Worth asking</h2>
          <List items={l.ask} />
        </div>
      </div>
      <div className="box grow">
        <h2>My medicines and allergies</h2>
        <F n="My medicines and allergies" area />
      </div>
    </Page>
  </>
);

const Forms = () => (
  <ol className="forms">
    {FORMS.map((f, i) => (
      <li key={f.name}>
        <StoolArt type={i + 1} />
        <strong>
          {i + 1}. {f.name}
        </strong>
      </li>
    ))}
  </ol>
);
const COLS = ["Date", "How many poos", "Of these, at night", "Type, 1 to 7", "Blood: no, little, a lot", "Had to rush?", "Pain, 0 to 10", "Notes: food, missed medicine, stress"];
const Stool = ({ n }: { n: number }) => (
  <Page title={`Stool chart, ${n} days`} wide={n === 14} tight lead="One line a day. Fill it in each evening, and take it to your appointment.">
    <div className="top">
      <Line label="Name" />
      <Line label="Poos on a normal day" />
      <Line label="Nurse line" />
    </div>
    <Forms />
    <table className="grid">
      <thead>
        <tr>
          <th scope="col">Day</th>
          {COLS.map((c, i) => (
            <th scope="col" key={c} className={i === 7 ? "notes" : i === 0 ? "date" : ""}>
              {c}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {days(n).map((d) => (
          <tr key={d}>
            <th scope="row">{d}</th>
            {COLS.map((c) => (
              <td key={c}>
                <F n={`Day ${d}: ${c}`} />
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
    <p className="warn">
      <strong>Call your IBD team</strong> after two or three days that are clearly worse than your normal. <strong>Six or more bloody poos in a day with a fever, a racing heart or feeling very ill: call 999 or go to A&amp;E.</strong>
    </p>
  </Page>
);

const MEALS = ["Date", "Breakfast", "Lunch", "Evening meal", "Snacks and drinks", "How my tummy was", "Poos"];
const Food = () => (
  <>
    {[1, 8].map((from, p) => (
      <Page key={from} title="Food and symptom diary" wide tight at={p + 1} of={2} lead={p ? "Week two." : "Week one. Write down what you eat and when symptoms come. One bad day proves nothing: look for what repeats."}>
        <table className="grid tall">
          <thead>
            <tr>
              <th scope="col">Day</th>
              {MEALS.map((m) => (
                <th scope="col" key={m} className={m === "Date" || m === "Poos" ? "date" : ""}>
                  {m}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {days(7, from).map((d) => (
              <tr key={d}>
                <th scope="row">{d}</th>
                {MEALS.map((m) => (
                  <td key={m}>
                    <F n={`Day ${d}: ${m}`} area />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <p className="warn">
          <strong>Do not cut out whole food groups on your own.</strong> Show this to your IBD team or a dietitian first, above all if you are losing weight.
        </p>
      </Page>
    ))}
  </>
);

const Plan = () => (
  <Page title="My flare plan" lead="Fill this in with your IBD nurse, and keep it where you and your family can find it.">
    <Me />
    <div className="green">
      <h2>1. Well: my normal</h2>
      <div className="two">
        <Line label="Poos a day" />
        <Line label="Last calprotectin" />
      </div>
      <Line label="My medicines" n="My medicines when I am well" />
      <p>Keep taking them, also when you feel well.</p>
    </div>
    <div className="amber">
      <h2>2. A flare may be starting</h2>
      <p>Two or three days that are clearly worse: more trips, blood or mucus, waking at night to go, cramps, unusual tiredness.</p>
      <ol>
        <li>Call the nurse line. Say how often you go, whether there is blood, and your temperature</li>
        <li>Keep taking your medicines. Drink enough. Avoid ibuprofen</li>
        <li>No loperamide unless your team agrees</li>
      </ol>
      <Line label="What my nurse and I agreed" />
      <F n="What my nurse and I agreed, continued" area />
    </div>
    <div className="red">
      <h2>3. Emergency: call 999 or go to A&amp;E</h2>
      <List items={["Six or more bloody poos in a day with a fever, a racing heart or feeling very ill", "Very heavy bleeding, sudden severe tummy pain, or a hard, swollen tummy", "Vomiting that will not stop, fainting or confusion", "Chest pain, trouble breathing, or a hot, swollen, painful leg"]} />
      <p>
        <strong>A high temperature while you take a medicine that lowers your immune system:</strong> call your team or 111 the same day.
      </p>
    </div>
    <Numbers />
    <div className="two">
      <div>
        <Line label="IBD nurse" />
        <Line label="Nurse line" />
      </div>
      <div>
        <Line label="Consultant" />
        <Line label="Plan agreed on" />
      </div>
    </div>
  </Page>
);

const Steroids = () => (
  <Page title="My steroid plan" lead="Your doctor or nurse fills in the doses. Tick each week when it is done.">
    <div className="two">
      <Line label="Medicine" />
      <Line label="Tablet strength" />
      <Line label="First day" />
      <Line label="Nurse line" />
    </div>
    <table className="grid week">
      <thead>
        <tr>
          {["Week", "From", "Dose each day (mg)", "Tablets each day", "How I feel"].map((c) => (
            <th scope="col" key={c} className={c === "How I feel" ? "notes" : ""}>
              {c}
            </th>
          ))}
          <th scope="col">Done</th>
        </tr>
      </thead>
      <tbody>
        {days(12).map((w) => (
          <tr key={w}>
            <th scope="row">{w}</th>
            {["From", "Dose each day in mg", "Tablets each day", "How I feel"].map((c) => (
              <td key={c}>
                <F n={`Week ${w}: ${c}`} />
              </td>
            ))}
            <td>
              <span className="tick" data-c={`Week ${w} done`} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
    <div className="two">
      <div className="box">
        <h2>Remember</h2>
        <List items={["Never stop suddenly. Your body needs time to make its own steroid again", "Take them in the morning, after food", "Ask about calcium and vitamin D", "Carry your steroid card, and show it to every doctor, dentist and pharmacist", "Get more tablets before these run out"]} />
      </div>
      <div className="amber">
        <h2>Call your team the same day</h2>
        <List items={["You are being sick and cannot keep the tablets down", "You have lost the plan, or have no tablets left", "Symptoms come back as the dose goes down", "Your mood changes a lot, or your sight blurs", "You have a high temperature, or you were near somebody with chickenpox or shingles"]} />
      </div>
    </div>
    <p>If you need more than one course in a year, or cannot get off steroids, ask about a different treatment.</p>
  </Page>
);

const Table = ({ name, cols, rows, first }: { name: string; cols: string[]; rows: number | string[]; first?: string }) => (
  <table className="grid">
    <thead>
      <tr>
        {first && <th scope="col">{first}</th>}
        {cols.map((c) => (
          <th scope="col" key={c}>
            {c}
          </th>
        ))}
      </tr>
    </thead>
    <tbody>
      {(typeof rows === "number" ? days(rows).map(String) : rows).map((r) => (
        <tr key={r}>
          {first && <th scope="row">{r}</th>}
          {cols.map((c) => (
            <td key={c}>
              <F n={`${name} ${r}: ${c}`} />
            </td>
          ))}
        </tr>
      ))}
    </tbody>
  </table>
);
const Record = () => (
  <>
    <Page title="Medicines, tests and vaccines" lead="Bring this to every clinic, pharmacy and dentist." at={1} of={2}>
      <Me />
      <div className="two">
        <Line label="My diagnosis" />
        <Line label="Since" />
      </div>
      <Line label="Allergies" />
      <h2>What I take now</h2>
      <Table name="Now" cols={["Medicine", "Dose", "How often", "Since", "What it is for"]} rows={9} />
      <h2>What I took before</h2>
      <Table name="Before" cols={["Medicine", "From and until", "Why it was stopped"]} rows={5} />
      <h2>Operations</h2>
      <Table name="Operation" cols={["What", "When", "Hospital"]} rows={3} />
    </Page>
    <Page title="Medicines, tests and vaccines" lead="Ask for copies of your results. You have a right to see them." at={2} of={2}>
      <h2>My results</h2>
      <Table name="Result" cols={["Date", "Calprotectin", "CRP", "Haemoglobin", "Ferritin", "Weight", "Other"]} rows={10} />
      <h2>Cameras and scans</h2>
      <Table name="Scan" cols={["Date", "What", "Result", "Next one due"]} rows={4} />
      <h2>Vaccines to ask about</h2>
      <Table name="Vaccine" first="Vaccine" cols={["Date", "Next one due"]} rows={["Flu, every year", "COVID-19", "Pneumococcal", "Hepatitis B", "HPV", "Shingles", "RSV, if you are older"]} />
      <p className="warn">
        <strong>Live vaccines</strong> are usually avoided while you take medicines that strongly lower the immune system. Which vaccines the NHS offers you depends on your age and your medicines.
      </p>
    </Page>
  </>
);

const Visit = () => (
  <Page title="Appointment sheet" lead="Fill in the top half before you go, and the bottom half before you leave.">
    <div className="two">
      <Line label="Date and time" />
      <Line label="With" />
    </div>
    <h2>Since last time</h2>
    <div className="two">
      <Line label="Poos a day" />
      <Line label="Blood" />
      <Line label="Nights I woke to go" />
      <Line label="Pain, 0 to 10" />
      <Line label="Weight" />
      <Line label="Doses I missed" />
    </div>
    <Line label="Also: joints, skin, eyes, mood, sleep, work" />
    <h2>My three questions</h2>
    {days(3).map((q) => (
      <div className="qa" key={q}>
        <Line label={`${q}.`} n={`Question ${q}`} />
        <F n={`Answer ${q}`} area />
      </div>
    ))}
    <h2>Before I leave</h2>
    <Line label="What we agreed" />
    <Line label="Changes to my medicines" />
    <Line label="Tests, and how I get the results" />
    <Line label="When it should get better, and what if not" />
    <Line label="Who I call, and the number" />
    <Line label="Next appointment" />
    <p>
      <strong>Handy to have with you:</strong> your medicines or a list of them, your stool chart, and somebody to listen with you, if you like. It is fine to say: &ldquo;Could you say that again in simpler words?&rdquo;
    </p>
  </Page>
);

const Wallet = () => (
  <div className="wallet">
    <div>
      <h2>I have inflammatory bowel disease</h2>
      <Line label="Name" />
      <Line label="Born" />
      <Line label="Type of IBD" />
      <Line label="Allergies" />
      <Line label="Call for me" />
    </div>
    <div>
      <h2>For ambulance and A&amp;E staff</h2>
      <Line label="Medicines" />
      <F n="Medicines, continued" />
      <Line label="Steroids?" />
      <Line label="Operations" />
      <Line label="IBD team" />
      <p>A medicine may lower my immune system or hide a fever. Steroids must not be stopped suddenly.</p>
    </div>
  </div>
);
const Card = () => (
  <Page title="Emergency card" lead="Print, cut along the dashed line and fold in the middle. Keep one, and give one to somebody close to you.">
    <Wallet />
    <Wallet />
    <div className="two">
      <div className="box">
        <h2>How to fill it in</h2>
        <List items={["Type once: both cards fill in together", "Under Steroids, write the dose, or \"none in the last year\"", "Change it when your medicines change", "Carry your steroid card too, if you were given one"]} />
      </div>
      <div className="red">
        <h2>Say this first</h2>
        <List items={["\"I have Crohn's\", or \"I have colitis\"", "The medicines you take, above all steroids and biologics", "Any operation on your bowel", "When this started, and how often you went today"]} />
      </div>
    </div>
    <Numbers />
  </Page>
);

const SHEETS: Record<string, ReactNode> = { "stool-14": <Stool n={14} />, "stool-30": <Stool n={30} />, food: <Food />, plan: <Plan />, steroids: <Steroids />, record: <Record />, visit: <Visit />, card: <Card /> };

export const all = [
  ...data.leaflets.map((l) => ({ file: l.file, title: l.title, html: renderToStaticMarkup(<Condition l={l} />) })),
  ...data.sheets.map((s) => ({ file: s.file, title: s.title, html: renderToStaticMarkup(SHEETS[s.id]) })),
];
