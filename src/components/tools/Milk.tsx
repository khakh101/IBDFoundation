"use client";
import { useState } from "react";

const shift = (time: string, hours: number) => {
  const [h, m] = time.split(":").map(Number);
  return `${String((h + hours + 24) % 24).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
};

/** Tablets 2 hours after dairy, or 1 hour before it: so no dairy from 2 hours before until 1 hour after. */
export function Milk() {
  const [time, setTime] = useState("21:00");
  return (
    <div className="milk">
      <label>
        When do you take it?
        <input type="time" value={time} onChange={(e) => e.target.value && setTime(e.target.value)} />
      </label>
      <ol aria-live="polite">
        <li>
          <strong>{shift(time, -2)}</strong> Last milk, cheese, yoghurt or butter
        </li>
        <li className="milk-now">
          <strong>{time}</strong> Take your tablet with water
        </li>
        <li>
          <strong>{shift(time, 1)}</strong> Dairy is fine again
        </li>
      </ol>
    </div>
  );
}
