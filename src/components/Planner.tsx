"use client";
import { useEffect, useRef } from "react";
import { mountNotebook } from "@/journey/notebook";
import Link from "next/link";
import { accountQuestions } from "@/lib/my-questions";
import { Notebook } from "./Notebook";
import planner from "../../content/planner.json";
import "@/journey/journey.css";

/** The appointment planner: suggested questions by situation, and the visitor's own list. */
export function Planner() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => mountNotebook(ref.current!, accountQuestions).destroy, []);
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
                    Add to my questions
                  </button>
                </li>
              ))}
            </ul>
            <p>
              Before you ask: <Link href={g.href}>{g.label}</Link>
            </p>
          </details>
        ))}
      </div>
    </div>
  );
}
