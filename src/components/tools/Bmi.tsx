"use client";
import { useState } from "react";
import { bmi, FT, group, IN, LB, ST, trend } from "@/lib/bmi";
import type { Kept } from "@/lib/keep";
import { KeepBar, useKeep } from "./Keep";
import { WeightChange, WeightLine } from "./Weight";

type Body = { cm: number; lower: boolean; metric: boolean };
const num = (s = "") => Number(s.replace(",", ".")) || 0;
const here = () => new Date().toLocaleDateString("en-CA");
const round = (n: number) => String(Math.round(n * 10) / 10);
/** 11 st 13.96 lb is 12 st 0 */
export const stones = (kg: number) => {
  const lb = Math.round(kg / LB);
  return `${Math.floor(lb / 14)} st ${lb % 14} lb`;
};

export function Bmi({ kept }: { kept: Kept }) {
  const keep = useKeep(kept);
  const body = keep.get<Body>("body")[""];
  const weights = keep.get<{ kg: number }>("weight");
  const metric = body?.metric ?? true;
  const lower = body?.lower ?? false;
  const [f, setF] = useState<Record<string, string>>({});
  const [on, setOn] = useState(here);
  const [said, setSaid] = useState("");

  const latest = Object.keys(weights).sort().at(-1);
  // what is typed counts first, then what is saved
  const start: Record<string, string> = !body?.cm ? {} : metric ? { cm: round(body.cm) } : { ft: String(Math.floor(Math.round(body.cm / IN) / 12)), in: String(Math.round(body.cm / IN) % 12) };
  const v = (n: string) => num(f[n] ?? start[n]);
  // untouched, the height stays exact: 175 cm must not become 5 ft 9 and then 175.3
  const cm = body?.cm && ![f.cm, f.ft, f.in].some((x) => x !== undefined) ? body.cm : metric ? v("cm") : v("ft") * FT + v("in") * IN;
  const typed = metric ? v("kg") : v("st") * ST + v("lb") * LB;
  const kg = typed || (latest ? weights[latest].kg : 0);
  const tall = cm >= 120 && cm <= 230;
  const heavy = (n: number) => n >= 25 && n <= 350;
  const value = tall && heavy(kg) ? bmi(cm, kg) : null;
  const change = trend(weights);
  const keepBody = (b: Partial<Body>) => keep.put("body", "", { cm: tall ? cm : (body?.cm ?? 0), lower, metric, ...b });
  const units = (to: boolean) => {
    if (to === metric) return;
    setF({});
    keepBody({ metric: to });
  };
  const field = (name: string, label: string) => (
    <label key={name}>
      {label}
      <input inputMode="decimal" value={f[name] ?? start[name] ?? ""} maxLength={6} onChange={(e) => setF({ ...f, [name]: e.target.value })} />
    </label>
  );

  function save(e: React.FormEvent) {
    e.preventDefault();
    if (!heavy(typed)) return setSaid("Please enter your weight first.");
    if (tall) keepBody({});
    keep.put("weight", on, { kg: Math.round(typed * 10) / 10 });
    setF({ ...f, kg: "", st: "", lb: "" });
    setSaid("Weight added.");
  }

  return (
    <div className="tool weigh">
      <KeepBar keep={keep} />
      <div className="chips" role="group" aria-label="Units">
        <button type="button" aria-pressed={metric} onClick={() => units(true)}>
          cm and kg
        </button>
        <button type="button" aria-pressed={!metric} onClick={() => units(false)}>
          feet and stones
        </button>
      </div>
      <form className="contact" onSubmit={save}>
        <div className="weigh-row">{metric ? [field("cm", "Height in cm"), field("kg", "Weight in kg")] : [field("ft", "Height, feet"), field("in", "Inches"), field("st", "Weight, stones"), field("lb", "Pounds")]}</div>
        <label className="consent">
          <input type="checkbox" checked={lower} onChange={(e) => keepBody({ lower: e.target.checked })} />
          <span>My family background is Asian, Black African, African-Caribbean or Middle Eastern. Health risks start at a lower BMI then</span>
        </label>
        <div className="weigh-row weigh-save">
          <label>
            Weighed on
            <input type="date" value={on} max={here()} min="2000-01-01" onChange={(e) => setOn(e.target.value)} suppressHydrationWarning required />
          </label>
          <button className="btn j-go">Add to my weight tracker</button>
        </div>
        <p role="status">{said}</p>
      </form>

      <div className="tool-out" aria-live="polite">
        {value === null ? (
          <p>Fill in your height and weight to see your BMI.</p>
        ) : (
          <>
            <p className="tool-big">
              <strong>{value.toFixed(1)}</strong> {group(value, lower)}
            </p>
            <div className="bmi-bar" aria-hidden="true">
              <span style={{ insetInlineStart: `${Math.min(100, Math.max(0, ((value - 14) / 26) * 100))}%` }} />
            </div>
          </>
        )}
        {((value ?? 99) < 18.5 || (change?.lost ?? 0) >= 5) && (
          <p className="tool-note">
            <strong>Tell your IBD team this week.</strong> {(value ?? 99) < 18.5 ? "A BMI under 18.5" : "Losing 5% or more within 6 months without trying"} can mean that your body is short of food, or that your IBD is active. Ask for a dietitian.
          </p>
        )}
        {value !== null && value >= 18.5 && value < 20 && (change?.lost ?? 0) < 5 && <p className="tool-note">Below 20, it is worth keeping an eye on your weight. Mention it at your next appointment.</p>}
        {(change?.lost ?? 0) <= -5 && <p className="tool-note">Steroids can bring hunger and water into the body, and weight with them. Do not stop them for that reason. Talk to your team.</p>}
      </div>

      <section aria-labelledby="track-t">
        <h2 id="track-t">My weight tracker</h2>
        {!latest ? (
          <p>Add a weight now, and older ones if you remember them. From two weights on, you see how it changes.</p>
        ) : (
          <>
            <div className="track">
              <WeightLine weights={weights} say={metric ? (n) => `${round(n)} kg` : stones} per={metric ? 1 : ST} unit={metric ? "kg" : "stones"} />
              <WeightChange change={change} />
            </div>
            <details className="track-list">
              <summary>All weights</summary>
              <ul>
                {Object.keys(weights)
                  .sort()
                  .reverse()
                  .map((d) => (
                    <li key={d}>
                      <time dateTime={d}>{new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "UTC" }).format(new Date(d))}</time> <strong>{metric ? `${round(weights[d].kg)} kg` : stones(weights[d].kg)}</strong>{" "}
                      <button type="button" className="linklike" aria-label={`Remove the weight of ${d}`} onClick={() => keep.put("weight", d, null)}>
                        Remove
                      </button>
                    </li>
                  ))}
              </ul>
            </details>
          </>
        )}
      </section>
    </div>
  );
}
