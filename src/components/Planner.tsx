"use client";
import { useEffect, useRef } from "react";
import { mountNotebook } from "@/journey/notebook";
import { Notebook } from "./Notebook";
import planner from "../../content/planner.json";
import "@/journey/journey.css";

/** The appointment planner: suggested questions by situation, and the visitor's own list. */
export function Planner() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => mountNotebook(ref.current!).destroy, []);
  return (
    <div ref={ref} className="planner">
      <Notebook />
      <div className="planner-groups">
        {planner.groups.map((g, i) => (
          <details key={g.title} open={i === 0}>
            <summary>{g.title}</summary>
            <ul>
              {g.questions.map((q) => (
                <li key={q}>
                  <span>{q}</span>
                  <button type="button" className="j-save" data-ask={q}>
                    Save this question
                  </button>
                </li>
              ))}
            </ul>
          </details>
        ))}
      </div>
    </div>
  );
}
