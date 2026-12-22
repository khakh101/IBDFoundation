import Link from "next/link";
// The list of questions to take to an appointment. Markup only; src/journey/notebook.ts runs it.
export function Notebook({ dialog = false }: { dialog?: boolean }) {
  const inner = (
    <>
      <div className="nb-head">
        <h2 id="nb-title">My questions</h2>
        {dialog && (
          <button type="button" className="nb-x" data-nb-close="" aria-label="Close my questions">
            &times;
          </button>
        )}
      </div>
      <p>Kept in this browser only. We never see them. On a shared computer, clear the list when you are done.</p>
      <p data-nb-empty="">Nothing saved yet. Save questions as you go, or write your own.</p>
      <ol data-nb-list="" />
      <form data-nb-add="">
        <input type="text" aria-label="Write your own question" placeholder="Write your own question" maxLength={300} autoComplete="off" />
        <button type="submit" className="btn j-go">
          Add
        </button>
      </form>
      <p className="when-in">
        <Link href="/members/questions">Keep them in my account</Link>
      </p>
      <div className="nb-tools">
        <span data-nb-tools="" hidden>
          <button type="button" className="j-tool" data-nb-print="">Print</button>{" "}
          <button type="button" className="j-tool" data-nb-copy="">Copy</button>{" "}
          <button type="button" className="j-tool" data-nb-clear="">Clear all</button>
        </span>
        <button type="button" className="j-tool" data-nb-undo="" hidden>
          Undo clear
        </button>
      </div>
      <p className="nb-status" data-nb-status="" role="status" />
    </>
  );
  return dialog ? (
    <dialog className="nb" data-notebook="" aria-labelledby="nb-title">
      {inner}
    </dialog>
  ) : (
    <section className="nb nb-page" data-notebook="" aria-labelledby="nb-title">
      {inner}
    </section>
  );
}
