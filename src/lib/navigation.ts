import data from "../../content/navigation.json";

export type NavLink = { label: string; href: string };
/** One menu. Its links are sorted into groups; a menu with a single group needs no title. */
export type NavGroup = { title?: string; links: NavLink[] };
export type NavMenu = { id: string; label: string; groups: NavGroup[] };

export const MENU: NavMenu[] = data.menu;
export const LEGAL: NavLink[] = data.legal;

/** Links that make no sense once somebody is logged in. */
export const outsideOnly = (l: NavLink) => (["/join", "/sign-in"].includes(l.href) ? "when-out" : undefined);

/** Every page the site links to; its text is content/pages/<address>.md. */
const ROUTES = ["/professionals/library", "/professionals/sign-in"]; // these have code of their own
export const PAGES: NavLink[] = [...MENU.flatMap((m) => m.groups.flatMap((g) => g.links)), ...LEGAL, ...data.other].filter((l) => !ROUTES.includes(l.href));
