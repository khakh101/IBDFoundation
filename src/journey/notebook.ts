// "My questions": things to ask a doctor or IBD nurse, with room for what they said. Kept in this browser,
// or in the account of a member who agreed to that. Works on any page: buttons with [data-ask] add a
// question, [data-notebook] elements show the list.
import { has, join, KEY, LIMIT, LONGEST, parse, WHO, type Answer, type Question } from "./questions";

/** Where a logged-in member keeps the list instead of this browser. */
export type Account = { list: Question[]; save(list: Question[]): Promise<boolean> };

function read(): Question[] {
  try {
    return parse(JSON.parse(localStorage.getItem(KEY) ?? "[]"));
  } catch {
    return [];
  }
}
const make = <K extends keyof HTMLElementTagNameMap>(tag: K, props: Record<string, unknown> = {}, ...inside: (Node | string)[]) => {
  const el = document.createElement(tag);
  Object.assign(el, props);
  el.append(...inside);
  return el;
};

export function mountNotebook(root: HTMLElement, open?: () => Promise<Account | null>) {
  const off = new AbortController();
  const { signal } = off;
  const all = <T extends HTMLElement>(q: string) => [...root.querySelectorAll<T>(q)];
  const say = (text: string) => all("[data-nb-status]").forEach((el) => (el.textContent = text));
  let list = read();
  let cleared: Question[] | null = null;
  let account: Account | null = null;
  /** questions this browser holds that the account does not have */
  let stray: Question[] = [];

  function draw() {
    all("[data-nb-count]").forEach((el) => (el.textContent = String(list.length)));
    all<HTMLButtonElement>("[data-ask]").forEach((b) => {
      const saved = has(list, b.dataset.ask!);
      b.setAttribute("aria-pressed", String(saved));
      b.textContent = saved ? "On my list" : "Add to my questions";
    });
    all("[data-notebook]").forEach((nb) => {
      const known = JSON.parse(nb.dataset.answers ?? "{}") as Record<string, Answer>;
      nb.querySelector("[data-nb-list]")!.replaceChildren(...list.map((x, i) => row(x, i, known[x.q])));
    });
    all("[data-nb-empty]").forEach((el) => (el.hidden = list.length > 0));
    all("[data-nb-tools]").forEach((el) => (el.hidden = list.length === 0));
    all("[data-nb-undo]").forEach((el) => (el.hidden = !cleared));
    all("[data-nb-browser]").forEach((el) => (el.hidden = !!account));
    all("[data-nb-account]").forEach((el) => (el.hidden = !account));
    all("[data-nb-stray]").forEach((el) => (el.hidden = !stray.length));
  }
  function row(x: Question, i: number, known?: Answer) {
    const note = make("textarea", { rows: 2, maxLength: LONGEST.a, value: x.a ?? "", placeholder: "What did they say?" });
    note.dataset.nbNote = String(i);
    note.setAttribute("aria-label", `Their answer to: ${x.q}`);
    const remove = make("button", { type: "button", textContent: "Remove" });
    remove.dataset.nbRemove = String(i);
    remove.setAttribute("aria-label", `Remove: ${x.q}`);
    const body = make("div", {}, make("strong", { textContent: x.q }));
    if (x.who) body.append(make("small", { textContent: `For: ${WHO[x.who]}` }));
    if (known) body.append(make("details", {}, make("summary", { textContent: "What we can tell you" }), make("p", { textContent: `${known.text} ` }, make("a", { href: known.href, textContent: known.label }))));
    // the lines are only seen on paper
    body.append(note, make("p", { className: "nb-lines", textContent: x.a ?? "" }));
    return make("li", {}, body, remove);
  }
  function store() {
    if (account) {
      say("Saving…");
      const what = list;
      void account.save(what).then((ok) => what === list && say(ok ? "Saved to your account." : "That did not reach your account. Please try again, or print the list."), () => say("That did not reach your account. Please try again, or print the list."));
      return;
    }
    try {
      if (list.length) localStorage.setItem(KEY, JSON.stringify(list));
      else localStorage.removeItem(KEY);
    } catch {
      say("This browser is not storing the list, so it will be gone when you close the page. Print or copy it first.");
    }
  }
  function save(next: Question[]) {
    list = next.slice(0, LIMIT);
    store();
    draw();
  }

  root.addEventListener(
    "click",
    (e) => {
      const t = (e.target as Element).closest<HTMLElement>("button");
      if (!t) return;
      const d = t.dataset;
      if (d.ask) {
        cleared = null;
        save(has(list, d.ask) ? list.filter((x) => x.q !== d.ask) : [...list, { q: d.ask }]);
      } else if (d.nbRemove) {
        const i = Number(d.nbRemove);
        const from = t.closest("[data-notebook]");
        save(list.filter((_, k) => k !== i));
        (from?.querySelector<HTMLElement>("[data-nb-remove]") ?? from?.querySelector<HTMLElement>("input"))?.focus();
        say("Question removed.");
      } else if ("nbOpen" in d) {
        root.querySelector<HTMLDialogElement>("dialog[data-notebook]")?.showModal();
      } else if ("nbClose" in d) {
        t.closest("dialog")?.close();
      } else if ("nbClear" in d) {
        cleared = list;
        save([]);
        say("All questions cleared.");
        t.closest("[data-notebook]")?.querySelector<HTMLElement>("[data-nb-undo]")?.focus();
      } else if ("nbUndo" in d && cleared) {
        const back = cleared;
        cleared = null;
        save(back);
        say("Questions restored.");
      } else if ("nbAddStray" in d) {
        const more = stray;
        stray = [];
        localStorage.removeItem(KEY);
        save(join(list, more));
      } else if ("nbPrint" in d) {
        document.documentElement.classList.add("print-notebook");
        window.print();
        document.documentElement.classList.remove("print-notebook");
      } else if ("nbCopy" in d) {
        navigator.clipboard.writeText(list.map((x, i) => `${i + 1}. ${x.q}${x.a ? `\n   ${x.a}` : ""}`).join("\n")).then(
          () => say("Copied."),
          () => say("Copying did not work here. You can print the list instead."),
        );
      }
    },
    { signal },
  );
  root.addEventListener(
    "submit",
    (e) => {
      const f = e.target as HTMLFormElement;
      if (!("nbAdd" in f.dataset)) return;
      e.preventDefault();
      const input = f.querySelector("input")!;
      const q = input.value.trim().slice(0, LONGEST.q);
      if (!q) return;
      cleared = null;
      const who = f.querySelector("select")!.value as Question["who"] | "";
      if (!has(list, q)) save([...list, { q, ...(who && { who }) }]);
      input.value = "";
    },
    { signal },
  );
  root.addEventListener(
    "change",
    (e) => {
      const note = e.target as HTMLTextAreaElement;
      const i = Number(note.dataset?.nbNote ?? -1);
      if (i < 0 || !list[i]) return;
      const a = note.value.trim();
      list = list.map((x, k) => (k === i ? { ...x, a: a || undefined } : x));
      note.nextElementSibling!.textContent = a;
      store();
    },
    { signal },
  );
  // another tab changed the list
  window.addEventListener("storage", (e) => !account && e.key === KEY && ((list = read()), draw()), { signal });
  draw();

  const before = list;
  void open?.().then(
    (a) => {
      if (!a || signal.aborted) return;
      // what was added while the account was still opening goes along
      const fresh = list.filter((x) => !has(before, x.q));
      account = a;
      list = a.list;
      stray = before.filter((x) => !has(a.list, x.q));
      if (fresh.length) save(join(list, fresh));
      else draw();
    },
    () => {},
  );
  return { destroy: () => off.abort() };
}
