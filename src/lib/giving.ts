// What an amount of money sponsors. Prices and words are in content/donate.json.
import data from "../../content/donate.json";

export const ITEMS = data.items;
export type Thing = keyof typeof ITEMS;
export type Gift = Record<Thing, number> & { /** pounds that do not add up to a whole thing */ rest: number };
export type Often = "once" | "month" | "year";
export const THINGS = Object.keys(ITEMS) as Thing[];
export const MOST = 10_000;
export const NONE: Gift = { key: 0, kit: 0, server: 0, rest: 0 };

export const total = (g: Gift) => THINGS.reduce((sum, t) => sum + g[t] * ITEMS[t].price, g.rest);

/** Shares an amount out: mostly kits, about a fifth to the servers from the point where both fit, and keys for what is left. */
export function share(pounds: number): Gift {
  const { key, kit, server } = { key: ITEMS.key.price, kit: ITEMS.kit.price, server: ITEMS.server.price };
  const g = { ...NONE };
  if (pounds >= server + kit) g.server = Math.min(12, Math.max(1, Math.floor(pounds / 5 / server)));
  else if (pounds >= server && pounds < server + key) g.server = 1;
  let left = pounds - g.server * server;
  g.kit = Math.floor(left / kit);
  left -= g.kit * kit;
  g.key = Math.floor(left / key);
  g.rest = left - g.key * key;
  return g;
}

/** What a monthly gift comes to in a year; the pounds left over each month add up to keys. */
export function aYear(g: Gift): Gift {
  const rest = g.rest * 12;
  return { key: g.key * 12 + Math.floor(rest / ITEMS.key.price), kit: g.kit * 12, server: g.server * 12, rest: rest % ITEMS.key.price };
}

export const pounds = (n: number) => `£${n.toLocaleString("en-GB", Number.isInteger(n) ? {} : { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
/** 25p for every pound */
export const giftAid = (n: number) => n / 4;

/** "5 welcome kits, 1 radar key and 1 month of our servers" */
export function inWords(g: Gift) {
  const parts = THINGS.filter((t) => g[t]).map((t) => `${g[t].toLocaleString("en-GB")} ${g[t] === 1 ? ITEMS[t].one : ITEMS[t].many}`);
  if (g.rest) parts.push(`${pounds(g.rest)} towards ${parts.length ? "the next one" : `a ${ITEMS.key.one}`}`);
  return parts.length > 1 ? `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}` : (parts[0] ?? "");
}
