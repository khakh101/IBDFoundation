"use client";
import { useState } from "react";
import data from "../../../content/nutrients.json";

const FILTERS = [
  { id: "g", label: "Low in fibre, for a flare", keep: (t: string) => t.includes("g") },
  { id: "v", label: "Vegetarian", keep: (t: string) => t.includes("v") },
  { id: "d", label: "No dairy", keep: (t: string) => !t.includes("d") },
];

export function Foods() {
  const [on, setOn] = useState<string[]>([]);
  const [one, setOne] = useState("");
  const flip = (id: string) => setOn(on.includes(id) ? on.filter((x) => x !== id) : [...on, id]);
  const list = data.nutrients.filter((n) => !one || n.id === one);
  return (
    <div className="tool">
      <div className="food-pick">
        <label>
          What are you short of?
          <select value={one} onChange={(e) => setOne(e.target.value)}>
            <option value="">Show all</option>
            {data.nutrients.map((n) => (
              <option key={n.id} value={n.id}>
                {n.name}
              </option>
            ))}
          </select>
        </label>
        <div className="chips" role="group" aria-label="Only show foods that are">
          {FILTERS.map((x) => (
            <button key={x.id} type="button" aria-pressed={on.includes(x.id)} onClick={() => flip(x.id)}>
              {x.label}
            </button>
          ))}
        </div>
      </div>
      <ul className="foods">
        {list.map((n) => {
          const foods = n.foods.filter(([, t]) => FILTERS.every((x) => !on.includes(x.id) || x.keep(t)));
          return (
            <li key={n.id}>
              <h2>{n.name}</h2>
              <p>{n.does}</p>
              {foods.length ? (
                <ul className="food-list">
                  {foods.map(([name]) => (
                    <li key={name}>{name}</li>
                  ))}
                </ul>
              ) : (
                <p className="tool-note">No food on our list fits. Ask your team about a supplement.</p>
              )}
              <dl>
                <dt>With IBD</dt>
                <dd>{n.ibd}</dd>
                <dt>Tip</dt>
                <dd>{n.tip}</dd>
                <dt>Adults need</dt>
                <dd>{n.need}</dd>
                <dt>Supplements</dt>
                <dd>{n.care}</dd>
              </dl>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
