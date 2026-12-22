import data from "../../content/navigation.json";

export type NavLink = { label: string; href: string };
export type NavGroup = { id: string; label: string; links: NavLink[] };

export const MENU: NavGroup[] = data.menu;
export const LEGAL: NavLink[] = data.legal;

/** Every page the site links to; its text is content/pages/<address>.md. */
const ROUTES = ["/professionals/library", "/professionals/sign-in"]; // these have code of their own
export const PAGES: NavLink[] = [...MENU.flatMap((g) => g.links), ...LEGAL, ...data.other].filter((l) => !ROUTES.includes(l.href));
