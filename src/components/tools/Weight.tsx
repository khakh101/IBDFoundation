"use client";
import { useEffect, useRef, useState } from "react";
import type { trend } from "@/lib/bmi";

const say = (d: string) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(d));
const W = 560, H = 230, L = 44, R = 16, T = 16, B = 30;

/** Weight over time. The steps of the axis are whole numbers of the unit. */
export function WeightLine({ weights, say: weight, per, unit }: { weights: Record<string, { kg: number }>; say: (kg: number) => string; per: number; unit: string }) {
  const [at, setAt] = useState<number | null>(null);
  const dates = Object.keys(weights).sort();
  const kg = dates.map((d) => weights[d].kg / per);
  const step = [1, 2, 5, 10, 20, 50].find((s) => (Math.max(...kg) - Math.min(...kg)) / s <= 4) ?? 100;
  const low = Math.floor(Math.min(...kg) / step - 0.5) * step;
  const high = Math.ceil(Math.max(...kg) / step + 0.5) * step;
  const t0 = Date.parse(dates[0]), span = Date.parse(dates.at(-1)!) - t0;
  const x = (i: number) => (span ? L + ((Date.parse(dates[i]) - t0) / span) * (W - L - R) : (L + W - R) / 2);
  const y = (n: number) => T + ((high - n) / (high - low)) * (H - T - B);
  const lines = Array.from({ length: Math.round((high - low) / step) + 1 }, (_, i) => low + i * step);
  const shown = at ?? dates.length - 1;

  function near(e: React.PointerEvent<SVGSVGElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - box.left) / box.width) * W;
    setAt(dates.reduce((best, _, i) => (Math.abs(x(i) - px) < Math.abs(x(best) - px) ? i : best), 0));
  }
  return (
    <figure className="wline">
      <figcaption>
        <strong>{weight(weights[dates[shown]].kg)}</strong> {say(dates[shown])}
      </figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Weight in ${unit} from ${say(dates[0])}, ${weight(weights[dates[0]].kg)}, to ${say(dates.at(-1)!)}, ${weight(weights[dates.at(-1)!].kg)}. Every value is in the list below.`} onPointerMove={near} onPointerDown={near} onPointerLeave={() => setAt(null)}>
        {lines.map((n) => (
          <g key={n}>
            <line x1={L} x2={W - R} y1={y(n)} y2={y(n)} className="grid" />
            <text x={L - 8} y={y(n) + 4} textAnchor="end">
              {n}
            </text>
          </g>
        ))}
        {span > 0 && at !== null && <line x1={x(at)} x2={x(at)} y1={T} y2={H - B} className="cross" />}
        <polyline points={kg.map((n, i) => `${x(i)},${y(n)}`).join(" ")} />
        {kg.map((n, i) => (kg.length <= 24 || i === shown) && <circle key={dates[i]} cx={x(i)} cy={y(n)} r={i === shown ? 6 : 4} />)}
        {span > 0 && <text x={L} y={H - 8}>{say(dates[0])}</text>}
        <text x={span ? W - R : x(0)} y={H - 8} textAnchor={span ? "end" : "middle"}>
          {say(dates.at(-1)!)}
        </text>
      </svg>
    </figure>
  );
}

const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.hasAttribute("data-a-still");

/** Bathroom scales whose needle swings to the change, while the figure counts up to it. */
export function WeightChange({ change }: { change: ReturnType<typeof trend> }) {
  const goal = change ? -change.lost : 0; // minus is a loss
  const [now, setNow] = useState(0);
  const from = useRef(0);
  useEffect(() => {
    const start = from.current, t0 = performance.now(), quiet = still();
    let frame = 0;
    const tick = (t: number) => {
      const p = quiet ? 1 : Math.min(1, Math.max(0, (t - t0) / 1400));
      // runs a little past the goal and settles, as a needle does
      const e = p === 1 ? 1 : 1 - Math.cos(p * Math.PI * 2.5) * (1 - p) ** 2;
      from.current = start + (goal - start) * e;
      setNow(from.current);
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [goal]);

  // the needle may swing past the goal, the figure may not
  const figure = Math.min(Math.abs(now), Math.abs(goal)).toFixed(1);
  const steady = Math.abs(goal) < 0.5;
  return (
    <div className="dial" data-way={!change || steady ? "steady" : goal < 0 ? "loss" : "gain"}>
      <svg viewBox="0 0 200 172" aria-hidden="true">
        <rect x="6" y="6" width="188" height="160" rx="30" className="dial-box" />
        <path d="M34 98A66 66 0 0 1 166 98" className="dial-arc" />
        <path d="M34 98A66 66 0 0 1 100 32" className="dial-loss" />
        <path d="M100 32A66 66 0 0 1 166 98" className="dial-gain" />
        {[-10, -5, 0, 5, 10].map((n) => (
          <line key={n} x1="100" x2="100" y1="42" y2={n % 10 ? 49 : 53} transform={`rotate(${n * 9} 100 98)`} className="dial-tick" />
        ))}
        <g transform={`rotate(${Math.max(-11, Math.min(11, now)) * 9} 100 98)`}>
          <path d="M96 98L100 40L104 98Z" className="dial-needle" />
        </g>
        <circle cx="100" cy="98" r="8" className="dial-needle" />
        <text x="100" y="146" textAnchor="middle">
          {change ? `${figure === "0.0" ? "" : now < 0 ? "−" : "+"}${figure}%` : "–"}
        </text>
      </svg>
      <p>{!change ? "Add a second weight to see the change." : steady ? `Steady since ${say(change.first)}` : `${Math.abs(goal)}% ${goal < 0 ? "lost" : "gained"} since ${say(change.first)}`}</p>
    </div>
  );
}
