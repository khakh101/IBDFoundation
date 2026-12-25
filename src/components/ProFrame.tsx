// What the pages behind a professional membership share: the tabs, and the closed door.
import Link from "next/link";
import { signOut } from "@/app/sign-in/actions";
import { day } from "@/lib/members";

export function ProTabs({ at }: { at: "library" | "leaflets" | "materials" }) {
  return (
    <nav className="tabs" aria-label="Professional membership">
      <Link href="/professionals/library" aria-current={at === "library" ? "page" : undefined}>
        Library
      </Link>
      <Link href="/professionals/leaflets" aria-current={at === "leaflets" ? "page" : undefined}>
        Leaflets for patients
      </Link>
      <Link href="/professionals/materials" aria-current={at === "materials" ? "page" : undefined}>
        Request materials
      </Link>
    </nav>
  );
}

export function LogOut() {
  return (
    <form action={signOut} className="signout home-actions">
      <Link className="btn btn-member" href="/sign-in/password">
        Change password
      </Link>
      <button className="btn btn-member" type="submit">
        Log out
      </button>
    </form>
  );
}

export function ProClosed({ title, email, until }: { title: string; email: string | null; until: string | null }) {
  return (
    <article className="page">
      <header className="page-head">
        <h1>{title}</h1>
        <p className="lead">This part of the site is for healthcare professionals with a yearly membership.</p>
      </header>
      <div className="prose locked">
        {email ? (
          <>
            <p>
              You are logged in as <strong>{email}</strong>. {until ? `Your membership ended on ${day(until)}.` : "There is no paid membership for this address yet."}
            </p>
            <p>
              <Link className="btn j-go" href="/professionals/membership">
                {until ? "Renew membership" : "Become a professional member"}
              </Link>
            </p>
            <LogOut />
          </>
        ) : (
          <p className="home-actions">
            <Link className="btn j-go" href="/sign-in">
              Log in
            </Link>
            <Link className="btn btn-member" href="/professionals/membership">
              See what membership includes
            </Link>
          </p>
        )}
      </div>
    </article>
  );
}
