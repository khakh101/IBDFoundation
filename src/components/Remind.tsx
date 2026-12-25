"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { remind, tryReminder } from "@/app/staff/actions";

/** Reminds everybody who is due, a few at a time. */
export function Remind({ due, ready }: { due: number; ready: boolean }) {
  const router = useRouter();
  const [said, setSaid] = useState("");
  const [busy, setBusy] = useState(false);

  async function run(work: () => Promise<string>) {
    setBusy(true);
    setSaid(await work().catch(() => "It stopped. What was sent is noted, so you can press it again."));
    setBusy(false);
  }
  const all = async () => {
    let sent = 0;
    for (;;) {
      const r = await remind();
      if (!r) return `${sent} sent, then it stopped. You can press it again: nobody gets it twice.`;
      sent += r.sent;
      if (!r.left || !r.sent) return `Done. ${sent} sent.`;
      setSaid(`${sent} sent, ${r.left} to go. Please keep this page open.`);
    }
  };
  return (
    <>
      <p>A member gets one reminder in the last 30 days and one after the end. Press the button about once a week. Nobody gets the same one twice.</p>
      {!ready && <p className="tool-note">The email sender is not set up here, so nothing can be sent.</p>}
      <div className="home-actions">
        <button type="button" className="btn j-go" disabled={!ready || !due || busy} onClick={() => window.confirm(`Send a reminder to ${due} ${due === 1 ? "member" : "members"}?`) && void run(all).then(() => router.refresh())}>
          Send reminders to {due}
        </button>
        <button type="button" className="btn btn-member" disabled={!ready || busy} onClick={() => void run(async () => ((await tryReminder(false)) ? "A test is on its way to you." : "The test was not sent."))}>
          Send me a test
        </button>
      </div>
      <p role="status">{said}</p>
    </>
  );
}
