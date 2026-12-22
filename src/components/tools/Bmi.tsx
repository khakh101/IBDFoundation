"use client";
import { useState } from "react";
import { bmi, FT, group, IN, LB, lost, ST } from "@/lib/bmi";

const num = (s: string) => Number(s.replace(",", ".")) || 0;

export function Bmi() {
  const [metric, setMetric] = useState(true);
  const [f, setF] = useState<Record<string, string>>({});
  const [lower, setLower] = useState(false);
  const field = (name: string, label: string) => (
    <label key={name}>
      {label}
      <input inputMode="decimal" value={f[name] ?? ""} maxLength={6} onChange={(e) => setF({ ...f, [name]: e.target.value })} />
    </label>
  );
  const v = (name: string) => num(f[name] ?? "");
  const cm = metric ? v("cm") : v("ft") * FT + v("in") * IN;
  const kg = metric ? v("kg") : v("st") * ST + v("lb") * LB;
  const before = metric ? v("bkg") : v("bst") * ST + v("blb") * LB;
  const ok = cm >= 120 && cm <= 230 && kg >= 25 && kg <= 350;
  const value = ok ? bmi(cm, kg) : 0;
  const change = ok && before >= 25 && before <= 350 ? lost(before, kg) : null;
  const low = value < 18.5;
  const at = Math.min(100, Math.max(0, ((value - 14) / 26) * 100));

  return (
    <div className="tool">
      <div className="chips" role="group" aria-label="Units">
        <button type="button" aria-pressed={metric} onClick={() => setMetric(true)}>
          cm and kg
        </button>
        <button type="button" aria-pressed={!metric} onClick={() => setMetric(false)}>
          feet and stones
        </button>
      </div>
      <form className="contact" onSubmit={(e) => e.preventDefault()}>
        <div className="contact-row">{metric ? [field("cm", "Height in cm"), field("kg", "Weight now in kg")] : [field("ft", "Height, feet"), field("in", "Inches"), field("st", "Weight now, stones"), field("lb", "Pounds")]}</div>
        <div className="contact-row">{metric ? field("bkg", "Weight 3 to 6 months ago in kg, if you know it") : [field("bst", "Weight 3 to 6 months ago, stones"), field("blb", "Pounds")]}</div>
        <label className="consent">
          <input type="checkbox" checked={lower} onChange={(e) => setLower(e.target.checked)} />
          <span>My family background is Asian, Black African, African-Caribbean or Middle Eastern. Health risks start at a lower BMI then</span>
        </label>
      </form>

      <div className="tool-out" aria-live="polite">
        {!ok ? (
          <p>Fill in your height and weight. Nothing is stored or sent.</p>
        ) : (
          <>
            <p className="tool-big">
              <strong>{value.toFixed(1)}</strong> {group(value, lower)}
            </p>
            <div className="bmi-bar" aria-hidden="true">
              <span style={{ insetInlineStart: `${at}%` }} />
            </div>
            {change !== null && (
              <p>
                {Math.abs(change) < 0.5 ? "Your weight has hardly changed." : change > 0 ? `You have lost ${change}% of your weight.` : `You have gained ${-change}%.`}
              </p>
            )}
            {(low || (change ?? 0) >= 5) && (
              <p className="tool-note">
                <strong>Tell your IBD team this week.</strong> {low ? "A BMI under 18.5" : "Losing 5% or more within 3 to 6 months without trying"} can mean that your body is short of food, or that your IBD is active. Ask for a dietitian.
              </p>
            )}
            {!low && value < 20 && (change ?? 0) < 5 && <p className="tool-note">Below 20, it is worth keeping an eye on your weight. Mention it at your next appointment.</p>}
            {(change ?? 0) <= -5 && <p className="tool-note">Steroids can bring hunger and water into the body, and weight with them. Do not stop them for that reason. Talk to your team.</p>}
          </>
        )}
      </div>
    </div>
  );
}
