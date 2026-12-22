export const FT = 30.48, IN = 2.54, ST = 6.35029318, LB = 0.45359237;

export const bmi = (cm: number, kg: number) => Math.round((kg / (cm / 100) ** 2) * 10) / 10;

/** NHS groups. For some backgrounds the risk of diabetes and heart disease starts lower. */
export function group(value: number, lower: boolean) {
  const [over, obese] = lower ? [23, 27.5] : [25, 30];
  return value < 18.5 ? "underweight" : value < over ? "healthy weight" : value < obese ? "overweight" : "obese";
}

/** Percentage of the earlier weight lost; negative when weight went up. */
export const lost = (before: number, now: number) => Math.round(((before - now) / before) * 1000) / 10;

/** The last weight against the first one in the six months before it: percentage lost, or null with fewer than two. */
export function trend(weights: Record<string, { kg: number }>) {
  const dates = Object.keys(weights).sort();
  const last = dates.at(-1);
  const first = last && dates.find((d) => Date.parse(last) - Date.parse(d) <= 184 * 864e5);
  return !last || !first || first === last ? null : { lost: lost(weights[first].kg, weights[last].kg), first, last };
}
