"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { dropGroup, linkAddress, saveGroup, sendMore, startIssue, tryIssue } from "@/app/staff/actions";
import { among, doubles, KINDS, people, READY, type Account, type Signup } from "@/lib/audience";
import { issueHtml } from "@/lib/issue";

export type Issue = { id: string; subject: string; kinds: string[]; sent: number; done: boolean; created_at: string };
type Group = { name: string; kinds: string[] };
const STATUS = { confirmed: "Confirmed", pending: "Not confirmed yet", unsubscribed: "Stopped" };
const same = (a: string[], b: string[]) => a.length === b.length && a.every((x) => b.includes(x));
const reach = (kinds: string[]) => (kinds.length === Object.keys(KINDS).length ? "Everyone" : kinds.map((k) => KINDS[k]).join(", "));

export function NewsletterDesk({ signups, accounts, groups, issues, ready }: { signups: Signup[]; accounts: Account[]; groups: Group[]; issues: Issue[]; ready: boolean }) {
  const router = useRouter();
  const [kinds, setKinds] = useState<string[]>(Object.keys(KINDS));
  const [find, setFind] = useState("");
  const [apart, setApart] = useState<string[]>([]);
  const [said, setSaid] = useState("");
  const everyone = people(signups, accounts);
  const chosen = among(everyone, kinds);
  const reached = chosen.filter((p) => p.to);
  const pairs = doubles(signups, accounts).filter((d) => !apart.includes(d.email + d.account.email));
  const shown = chosen.filter((p) => `${p.name} ${p.emails.join(" ")}`.toLowerCase().includes(find.toLowerCase()));
  const link = async (address: string, account: string | null) => setSaid((await linkAddress(address, account)) ? (account ? `${address} now belongs to ${account}.` : `${address} stands on its own again.`) : "That did not work. Is there an account with that address?");

  return (
    <div className="news-desk">
      <p role="status" className="news-said">
        {said}
      </p>
      <section aria-labelledby="double-t">
        <h2 id="double-t">Possibly the same person</h2>
        <p>An address that is exactly the same as an account is grouped by itself. These are close. Grouped, a person gets one email, the right one for their account.</p>
        {!pairs.length && <p>Nothing to sort out.</p>}
        <ul className="pairs">
          {pairs.map((d) => (
            <li key={d.email + d.account.email}>
              <span>
                <b>{d.email}</b>
                Newsletter
              </span>
              <i aria-hidden="true" />
              <span>
                <b>{d.account.email}</b>
                {d.account.name}
              </span>
              <em>{d.why}</em>
              <div className="home-actions">
                <button type="button" className="btn j-go" onClick={() => void link(d.email, d.account.email)}>
                  Same person, group them
                </button>
                <button type="button" className="btn btn-member" onClick={() => setApart([...apart, d.email + d.account.email])}>
                  Leave apart
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="aud-t">
        <h2 id="aud-t">Who should get it?</h2>
        <div className="chips" role="group" aria-label="Ready-made groups">
          {[...READY, ...groups].map((g) => (
            <button key={g.name} type="button" aria-pressed={same(g.kinds, kinds)} onClick={() => setKinds(g.kinds)}>
              {g.name}
            </button>
          ))}
        </div>
        <fieldset className="kinds">
          <legend>Or choose who they are</legend>
          {Object.entries(KINDS).map(([k, label]) => (
            <label key={k}>
              <input type="checkbox" checked={kinds.includes(k)} onChange={(e) => setKinds(e.target.checked ? [...kinds, k] : kinds.filter((x) => x !== k))} />
              {label} <small>{among(everyone, [k]).length}</small>
            </label>
          ))}
        </fieldset>
        <p className="tool-big" aria-live="polite">
          <strong>{reached.length}</strong> {reached.length === 1 ? "person" : "people"} would get it
          {chosen.length > reached.length && <small> {chosen.length - reached.length} more have stopped it or not confirmed yet</small>}
        </p>
        <div className="home-actions">
          <button
            type="button"
            className="btn btn-member"
            disabled={!kinds.length}
            onClick={async () => {
              const name = window.prompt("A name for this group");
              if (name) setSaid((await saveGroup(name, kinds)) ? `Saved as ${name}.` : "That name is taken or too long.");
            }}
          >
            Save as a group
          </button>
          {groups.filter((g) => same(g.kinds, kinds)).map((g) => (
            <button key={g.name} type="button" className="btn btn-member" onClick={() => void dropGroup(g.name)}>
              Delete the group {g.name}
            </button>
          ))}
        </div>
        <details>
          <summary>See the people ({chosen.length})</summary>
          <label className="news-find">
            Find a name or an address
            <input type="search" value={find} onChange={(e) => setFind(e.target.value)} />
          </label>
          <div className="diary-scroll" tabIndex={0} role="region" aria-label="People">
            <table>
              <thead>
                <tr>
                  {["Person", "Addresses", "Who they are", "Newsletter", "Account"].map((h) => (
                    <th key={h} scope="col">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {shown.slice(0, 200).map((p) => (
                  <tr key={p.key}>
                    <td>{p.name || "–"}</td>
                    <td>{p.emails.join(", ")}</td>
                    <td>{p.kinds.map((k) => KINDS[k]).join(", ")}</td>
                    <td>{STATUS[p.status]}</td>
                    <td>
                      {p.emails.filter((e) => e !== p.key).map((e) => (
                        <button key={e} type="button" className="linklike" onClick={() => void link(e, null)}>
                          Take {e} out
                        </button>
                      ))}
                      {p.kinds[0] === "none" && (
                        <button
                          type="button"
                          className="linklike"
                          onClick={() => {
                            const to = window.prompt(`Which account does ${p.key} belong to? Enter its email address.`)?.trim().toLowerCase();
                            if (to) void link(p.key, to);
                          }}
                        >
                          Group with an account
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {shown.length > 200 && <p>The first 200 are shown. Search to find the others.</p>}
        </details>
      </section>

      <Compose kinds={kinds} count={reached.length} ready={ready} done={() => router.refresh()} />

      <section aria-labelledby="past-t">
        <h2 id="past-t">Sent before</h2>
        {!issues.length && <p>Nothing yet.</p>}
        <ul className="desk">
          {issues.map((i) => (
            <li key={i.id}>
              <p>
                <strong>{i.subject}</strong> <time dateTime={i.created_at}>{new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" }).format(new Date(i.created_at))}</time>
              </p>
              <p>
                {reach(i.kinds)}. {i.sent} sent.
              </p>
              {!i.done && <Rest id={i.id} ready={ready} done={() => router.refresh()} />}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

/** Sends portion by portion until everybody has it. */
async function sendOut(id: string, tell: (s: string) => void) {
  for (;;) {
    const r = await sendMore(id).catch(() => null);
    if (!r) return tell("It stopped. What was sent is noted, so you can go on below without anybody getting it twice.");
    tell(r.left ? `${r.sent} sent, ${r.left} to go. Please keep this page open.` : `Done. ${r.sent} sent.`);
    if (!r.left) return;
  }
}

function Rest({ id, ready, done }: { id: string; ready: boolean; done: () => void }) {
  const [said, setSaid] = useState("");
  return (
    <>
      <button type="button" className="btn btn-member" disabled={!ready || !!said} onClick={() => void sendOut(id, setSaid).then(done)}>
        Not finished. Go on sending
      </button>
      <p role="status">{said}</p>
    </>
  );
}

function Compose({ kinds, count, ready, done }: { kinds: string[]; count: number; ready: boolean; done: () => void }) {
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [said, setSaid] = useState("");
  const [busy, setBusy] = useState(false);
  const full = !!subject.trim() && !!body.trim();

  async function run(work: () => Promise<void>) {
    setBusy(true);
    await work();
    setBusy(false);
  }
  const send = () =>
    window.confirm(`Send "${subject}" to ${count} ${count === 1 ? "person" : "people"}?\n\n${reach(kinds)}`) &&
    run(async () => {
      const id = await startIssue(subject, body, kinds);
      if (!id) return setSaid("That was not sent. Please try again.");
      await sendOut(id, setSaid);
      setSubject("");
      setBody("");
      done();
    });
  return (
    <section aria-labelledby="write-t">
      <h2 id="write-t">Write it</h2>
      {!ready && <p className="tool-note">You can write and preview. Sending starts once the email sender is set up (docs/NEEDS.md, point 4).</p>}
      <div className="compose">
        <form className="contact" onSubmit={(e) => e.preventDefault()}>
          <label>
            Subject
            <input value={subject} maxLength={150} onChange={(e) => setSubject(e.target.value)} />
          </label>
          <label>
            Text
            <textarea rows={14} value={body} maxLength={20000} onChange={(e) => setBody(e.target.value)} aria-describedby="write-hint" />
          </label>
          <p id="write-hint" className="contact-hint">An empty line starts a new paragraph. ## makes a heading, **bold**, - a list, and [words](https://address) a link. A link alone in its paragraph becomes a button. A line that starts with &gt; goes into a pink box, --- draws a line, and ![what it shows](https://address) adds a picture. The subject is the big heading. The link to stop the emails is added by itself.</p>
          <div className="home-actions">
            <button type="button" className="btn btn-member" disabled={!ready || !full || busy} onClick={() => void run(async () => setSaid((await tryIssue(subject, body)) ? "A test is on its way to you." : "The test was not sent."))}>
              Send me a test
            </button>
            <button type="button" className="btn j-go" disabled={!ready || !full || busy || !count} onClick={() => void send()}>
              Send to {count}
            </button>
          </div>
          <p role="status">{said}</p>
        </form>
        <iframe title="Preview" sandbox="" srcDoc={issueHtml(subject || "Your subject", body || "Your text appears here.", "#")} />
      </div>
    </section>
  );
}
