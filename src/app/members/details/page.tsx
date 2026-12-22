import type { Metadata } from "next";
import Link from "next/link";
import { MemberDetails } from "@/components/MemberDetails";
import { ToolPage } from "@/components/ToolPage";
import { day } from "@/lib/members";
import { memberOnly } from "@/lib/pro";
import { leave } from "../actions";

export const metadata: Metadata = { title: "My details", robots: { index: false } };

export default async function Details() {
  const { member: m, email } = await memberOnly();
  return (
    <ToolPage title="My details" lead={`You log in with ${email}.`}>
      {m.kit_sent_on ? <p>Your welcome kit was posted on {day(m.kit_sent_on)}.</p> : m.wants_kit && <p>Your welcome kit is on our list to post.</p>}
      <MemberDetails member={m} />
      <p>
        <Link className="btn btn-member" href="/sign-in/password">
          Change password
        </Link>
      </p>
      <details className="leave">
        <summary>Leave the foundation</summary>
        <form action={leave}>
          <label className="consent">
            <input type="checkbox" name="sure" required />
            <span>Yes, end my membership and delete my details, including my newsletter address.</span>
          </label>
          <button className="btn btn-member">Leave</button>
        </form>
      </details>
    </ToolPage>
  );
}
