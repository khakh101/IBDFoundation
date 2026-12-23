import Link from "next/link";
import { LONGEST, WHO } from "@/journey/questions";
import { ANSWERS } from "@/lib/answers";
// The list of questions to take to an appointment. Markup only; src/journey/notebook.ts runs it.
export function Notebook({ dialog = false }: { dialog?: boolean }) {
  const inner = (
    <>
      <div className="nb-head">
        <h2 id="nb-title">Questions for my doctor or IBD nurse</h2>
        {dialog && (
          <button type="button" className="nb-x" data-nb-close="" aria-label="Close my questions">
            &times;
          </button>
        )}
      </div>
      <p className="nb-paper">
        <span>Date:</span> <span>Who I saw:</span>
      </p>
      <p data-nb-empty="">Nothing here yet. Add questions as you go, or write your own.</p>
      <ol data-nb-list="" />
      <form data-nb-add="">
        <label className="nb-own">
          Write your own question
          <input type="text" maxLength={LONGEST.q} autoComplete="off" />
        </label>
        <label>
          Who for
          <select defaultValue="">
            {Object.entries(WHO).map(([id, name]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <button type="submit" className="btn j-go">
          Add
        </button>
      </form>
      <div className="nb-tools">
        <span data-nb-tools="" hidden>
          <button type="button" className="btn j-go" data-nb-print="">
            Print my questions
          </button>{" "}
          <button type="button" className="j-tool" data-nb-copy="">
            Copy
          </button>{" "}
          <button type="button" className="j-tool" data-nb-clear="">
            Clear all
          </button>
        </span>
        <button type="button" className="j-tool" data-nb-undo="" hidden>
          Undo clear
        </button>
      </div>
      <p className="nb-status" data-nb-status="" role="status" />
      <p className="nb-where" data-nb-stray="" hidden>
        This browser holds questions that are not in your account.{" "}
        <button type="button" className="j-tool" data-nb-add-stray="">
          They are mine, add them
        </button>
      </p>
      <p className="nb-where" data-nb-account="" hidden>
        Kept in your account, so you have them wherever you log in. Our team cannot open them.
      </p>
      <p className="nb-where" data-nb-browser="">
        Kept in this browser only. We never see them. On a shared computer, clear the list when you are done.{" "}
        <Link className="when-in" href="/members/questions">
          Keep them in my account
        </Link>
      </p>
    </>
  );
  const props = { "data-notebook": "", "data-answers": JSON.stringify(ANSWERS), "aria-labelledby": "nb-title" };
  return dialog ? (
    <dialog className="nb" {...props}>
      {inner}
    </dialog>
  ) : (
    <section className="nb nb-page" {...props}>
      {inner}
    </section>
  );
}
