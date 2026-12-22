// The first 30 days as a timeline that fills in while the visitor scrolls. Text: content/days.json.
import data from "../../content/days.json";
import { annotateText, type Entry } from "@/lib/glossary";
import { DaysMount } from "./DaysMount";

export function DaysGuide() {
  const seen = new Set<Entry>();
  return (
    <ol className="days days-full" data-days="">
      <DaysMount />
      {data.weeks.map((w) => (
        <li key={w.title}>
          <p className="days-when">{w.when}</p>
          <h2>{w.title}</h2>
          <p>{w.text}</p>
          <ul>
            {w.steps.map((s) => (
              <li key={s.title}>
                <strong>{s.title}</strong> <span dangerouslySetInnerHTML={{ __html: annotateText(s.text, seen) }} />
              </li>
            ))}
          </ul>
          <p className="days-kind">{w.kind}</p>
        </li>
      ))}
    </ol>
  );
}
