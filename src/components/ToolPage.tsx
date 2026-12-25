import Link from "next/link";
import { isApproved } from "@/lib/approvals";
import { SITE_LIVE } from "@/lib/review";
import { textNow } from "@/lib/reviews";

/** The frame around a page in the members' area. */
export async function ToolPage({ title, lead, medical, children }: { title: string; lead: string; /** its key in src/lib/reviews.ts, for medical content */ medical?: string; children: React.ReactNode }) {
  const draft = !!medical && !SITE_LIVE && !(await isApproved(textNow(medical)));
  return (
    <>
      <p className="pro-back">
        <Link href="/members">My account</Link>
      </p>
      <article className="page">
        <header className="page-head">
          <h1>{title}</h1>
          <p className="lead">{lead}</p>
          {draft && <p className="page-review page-draft">Draft. A medical reviewer has not checked this page yet, so please do not rely on it for decisions about care.</p>}
        </header>
        {children}
      </article>
    </>
  );
}
