import data from "../../content/navigation.json";

export type NavLink = { label: string; href: string };
export type NavGroup = { id: string; label: string; links: NavLink[] };

export const MENU: NavGroup[] = data.menu;
export const LEGAL: NavLink[] = data.legal;

/** Every page the site links to; each gets a holding page until its real one exists. */
export const PAGES: NavLink[] = [...MENU.flatMap((g) => g.links), ...LEGAL, ...data.other];
