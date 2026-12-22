import Link from "next/link";
import { SITE_LIVE } from "@/lib/review";

/** The frame around a page in the members' area. */
export function ToolPage({ title, lead, status, children }: { title: string; lead: string; /** for medical content */ status?: string; children: React.ReactNode }) {
  return (
    <>
      <p className="pro-back">
        <Link href="/members">My account</Link>
      </p>
      <article className="page">
        <header className="page-head">
          <h1>{title}</h1>
          <p className="lead">{lead}</p>
          {status && status !== "reviewed" && !SITE_LIVE && <p className="page-review page-draft">Draft. A medical reviewer has not checked this page yet, so please do not rely on it for decisions about care.</p>}
        </header>
        {children}
      </article>
    </>
  );
}
