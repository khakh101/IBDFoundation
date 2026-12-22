// "My questions": things to ask at an appointment. Kept in this browser only, never sent anywhere.
// Works on any page: buttons with [data-ask] save a question, [data-notebook] elements show the list.
const KEY = "ibdQuestions";
const LIMIT = 50;

function read(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(v) ? v.filter((q) => typeof q === "string").slice(0, LIMIT) : [];
  } catch {
    return [];
  }
}

export function mountNotebook(root: HTMLElement) {
  const off = new AbortController();
  const { signal } = off;
  let list = read();
  let cleared: string[] | null = null;
  const all = <T extends HTMLElement>(q: string) => [...root.querySelectorAll<T>(q)];
  const say = (text: string) => all("[data-nb-status]").forEach((el) => (el.textContent = text));

  function draw() {
    all("[data-nb-count]").forEach((el) => (el.textContent = String(list.length)));
    all<HTMLButtonElement>("[data-ask]").forEach((b) => {
      const saved = list.includes(b.dataset.ask!);
      b.setAttribute("aria-pressed", String(saved));
      b.textContent = saved ? "Saved to my questions" : "Save this question";
    });
    all("[data-nb-list]").forEach((ol) => {
      ol.replaceChildren(
        ...list.map((q, i) => {
          const li = document.createElement("li");
          const span = document.createElement("span");
          span.textContent = q;
          const x = document.createElement("button");
          x.type = "button";
          x.textContent = "Remove";
          x.dataset.nbRemove = String(i);
          x.setAttribute("aria-label", `Remove: ${q}`);
          li.append(span, x);
          return li;
        }),
      );
    });
    all("[data-nb-empty]").forEach((el) => (el.hidden = list.length > 0));
    all("[data-nb-tools]").forEach((el) => (el.hidden = list.length === 0));
    all("[data-nb-undo]").forEach((el) => (el.hidden = !cleared));
  }
  function save(next: string[]) {
    list = next.slice(0, LIMIT);
    try {
      if (list.length) localStorage.setItem(KEY, JSON.stringify(list));
      else localStorage.removeItem(KEY);
    } catch {
      say("This browser is not storing the list, so it will be gone when you close the page. Print or copy it first.");
    }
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
        save(list.includes(d.ask) ? list.filter((q) => q !== d.ask) : [...list, d.ask]);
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
      } else if ("nbPrint" in d) {
        document.documentElement.classList.add("print-notebook");
        window.print();
        document.documentElement.classList.remove("print-notebook");
      } else if ("nbCopy" in d) {
        navigator.clipboard.writeText(list.map((q, i) => `${i + 1}. ${q}`).join("\n")).then(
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
      const q = input.value.trim().slice(0, 300);
      if (!q) return;
      cleared = null;
      if (!list.includes(q)) save([...list, q]);
      input.value = "";
    },
    { signal },
  );
  // another tab changed the list
  window.addEventListener("storage", (e) => e.key === KEY && ((list = read()), draw()), { signal });
  draw();
  return { destroy: () => off.abort() };
}
