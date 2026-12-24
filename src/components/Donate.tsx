"use client";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import data from "../../content/donate.json";
import { aYear, giftAid, inWords, ITEMS, MOST, NONE, pounds, share, THINGS, total, type Gift, type Often, type Thing } from "@/lib/giving";
import { Art, type ArtName } from "./KitArt";

const OFTEN: Record<Often, { label: string; after: string }> = {
  once: { label: "Just once", after: "once" },
  month: { label: "Every month", after: "every month" },
  year: { label: "Every year", after: "every year" },
};
/** how many are drawn before the shelf only counts */
const DRAWN: Record<Thing, number> = { key: 8, kit: 6, server: 6 };
type Home = "" | "uk" | "abroad" | "abroad-tax";

export function Donate({ preview, giftAidOn }: { preview: boolean; giftAidOn: boolean }) {
  const [often, setOften] = useState<Often>("once");
  const [gift, setGift] = useState<Gift>({ ...NONE, kit: 1 });
  const [typed, setTyped] = useState<string | null>(null);
  const [home, setHome] = useState<Home>("");
  const [aid, setAid] = useState(false);
  const [thanks, setThanks] = useState(false);
  const thanksAt = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (thanks) thanksAt.current?.focus();
  }, [thanks]);

  const sum = total(gift);
  const words = inWords(gift);
  const change = (g: Gift) => {
    if (total(g) > MOST) return;
    setTyped(null);
    setGift(g);
  };
  const type = (text: string) => {
    const digits = text.replace(/\D/g, "").replace(/^0+/, "");
    setTyped(digits);
    if (+digits <= MOST) setGift(share(+digits));
  };
  const tooMuch = typed !== null && +typed > MOST;
  const claims = aid && (home === "uk" || home === "abroad-tax");

  function tell() {
    const box = document.querySelector<HTMLTextAreaElement>('form.contact textarea[name="message"]');
    if (box && (!box.value || box.dataset.gift)) {
      box.value = `I would like to give ${pounds(sum)} ${OFTEN[often].after}: ${words}.`;
      box.dataset.gift = "1";
    }
    document.querySelector<HTMLInputElement>('form.contact input[name="name"]')?.focus();
  }

  if (thanks)
    return (
      <section className="gv-thanks" aria-labelledby="gv-thanks-t">
        <Heart />
        <h2 id="gv-thanks-t" ref={thanksAt} tabIndex={-1}>
          Thank you. That is {words}.
        </h2>
        <p>
          {pounds(sum)} {OFTEN[often].after}
          {claims && `, and ${pounds(giftAid(sum))} more from Gift Aid`}. Somebody you may never meet will feel the difference.
        </p>
        <Shelf gift={gift} />
        <p className="gv-note">This is a preview. Nothing was paid, and nothing you typed was sent or kept.</p>
        <button type="button" className="btn btn-member" onClick={() => setThanks(false)}>
          Back to my gift
        </button>
      </section>
    );

  return (
    <form
      className="gv"
      aria-label="Your gift"
      onSubmit={(e) => {
        e.preventDefault();
        if (sum && !tooMuch && preview) setThanks(true);
      }}
    >
      {preview ? (
        <p className="gv-note">
          <strong>Preview.</strong> Nothing is paid, sent or kept here. On the live site, Gift Aid appears once the charity&rsquo;s registration is confirmed, and the payment buttons once PayPal is connected.
        </p>
      ) : (
        <p className="gv-note">Online donations are not open yet. You can already see what a gift does, and tell us what you would like to sponsor.</p>
      )}

      <div className="gv-choose">
        <fieldset className="gv-often">
          <legend>How often would you like to give?</legend>
          <div>
            {(Object.keys(OFTEN) as Often[]).map((o) => (
              <label key={o}>
                <input type="radio" name="often" checked={often === o} onChange={() => setOften(o)} />
                <span>{OFTEN[o].label}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <h2>Pick what you would like to sponsor</h2>
        <ul className="gv-things">
          {THINGS.map((t) => {
            const i = ITEMS[t];
            return (
              <li key={t} data-on={gift[t] > 0 || undefined}>
                <Art name={i.art as ArtName} />
                <div className="gv-name">
                  <h3>{i.title}</h3>
                  {t === "kit" && <InKit />}
                </div>
                <p className="gv-price">{pounds(i.price)}</p>
                <p>{i.text}</p>
                <div className="gv-count" role="group" aria-label={i.title}>
                  <button type="button" aria-label={`One ${i.one} fewer`} aria-disabled={!gift[t]} onClick={() => gift[t] && change({ ...gift, [t]: gift[t] - 1 })}>
                    &minus;
                  </button>
                  <output>{gift[t]}</output>
                  <button type="button" aria-label={`One ${i.one} more`} onClick={() => change({ ...gift, [t]: gift[t] + 1 })}>
                    +
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
        <div className="gv-bigger">
          <span>Or something bigger:</span>
          {data.bigger.map((b) => {
            const g: Gift = { ...NONE, ...b.give };
            return (
              <span key={b.label} className="gv-big">
                <button type="button" onClick={() => change(g)}>
                  {b.label} <b>{pounds(total(g))}</b>
                </button>
                {g.kit > 0 && <InKit />}
              </span>
            );
          })}
        </div>

        <div className="gv-own">
          <label htmlFor="gv-amount">Or type your own amount</label>
          <div>
            <span aria-hidden="true">£</span>
            <input id="gv-amount" inputMode="numeric" autoComplete="off" value={typed ?? String(sum || "")} placeholder="0" onChange={(e) => type(e.target.value)} onBlur={() => !tooMuch && setTyped(null)} aria-describedby="gv-amount-hint" aria-invalid={tooMuch} />
          </div>
          <p id="gv-amount-hint">{tooMuch ? `For a gift above ${pounds(MOST)}, please write to us with the form below.` : "In whole pounds. We show you what it becomes."}</p>
        </div>
      </div>

      <aside className="gv-sum" aria-labelledby="gv-sum-t">
        <h2 id="gv-sum-t">Your gift</h2>
        <p className="gv-total">
          <b>{pounds(sum)}</b> {OFTEN[often].after}
        </p>
        <Shelf gift={gift} />
        <p className="gv-words" role="status">
          {sum ? `That is ${words}${often === "once" ? "" : `, ${OFTEN[often].after}`}.` : "Add something to the shelf."}
        </p>
        {often === "month" && sum > 0 && (
          <p className="gv-year">
            In a year that makes {pounds(sum * 12)}: {inWords(aYear(gift))}.
          </p>
        )}
        {claims && sum > 0 && (
          <p className="gv-plus">
            <Heart /> <span>Gift Aid adds {pounds(giftAid(sum))}, so we receive {pounds(sum + giftAid(sum))}.</span>
          </p>
        )}
      </aside>

      <div className="gv-finish">
        {giftAidOn && <GiftAid {...{ home, setHome, aid, setAid, sum, often }} />}
        {preview ? (
          <section className="gv-pay" aria-labelledby="gv-pay-t">
            <h2 id="gv-pay-t">How would you like to pay?</h2>
            <div>
              {(often === "once" ? ["Apple Pay", "Google Pay", "PayPal", "Debit or credit card"] : ["PayPal", "Debit or credit card"]).map((w) => (
                <button key={w} type="submit" className="btn" aria-disabled={!sum || tooMuch}>
                  {w}
                </button>
              ))}
            </div>
            <p>{often === "once" ? "Apple Pay and Google Pay show only on phones and browsers that have them." : `We take ${pounds(sum)} ${OFTEN[often].after} until you stop. You can stop at any time. Apple Pay and Google Pay are for single gifts.`}</p>
          </section>
        ) : (
          <button type="button" className="btn btn-donate" disabled={!sum || tooMuch} onClick={tell}>
            Tell us you would like to give this
          </button>
        )}
      </div>
    </form>
  );
}

/** The i beside a kit. It opens under a mouse, and by a tap or a key for everyone else. */
function InKit() {
  const [open, setOpen] = useState(false);
  const id = useId();
  const box = useRef<HTMLSpanElement>(null);
  const later = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => {
    if (!open) return;
    // upwards when the list would leave the screen below and there is room above
    const list = box.current!.querySelector<HTMLElement>(".gv-in")!;
    list.removeAttribute("data-up");
    const at = box.current!.getBoundingClientRect();
    if (at.bottom + list.offsetHeight > innerHeight && at.top - list.offsetHeight > document.querySelector(".site-top")!.getBoundingClientRect().bottom) list.setAttribute("data-up", "");
    const out = (e: Event) => !box.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", out);
    document.addEventListener("focusin", out);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", out);
      document.removeEventListener("focusin", out);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);
  useEffect(() => () => clearTimeout(later.current), []);
  const hover = (on: boolean) => (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    clearTimeout(later.current);
    // a moment to reach the list with the mouse
    if (on) setOpen(true);
    else later.current = setTimeout(() => setOpen(false), 200);
  };
  return (
    <span ref={box} className="gv-info" onPointerEnter={hover(true)} onPointerLeave={hover(false)}>
      {/* a mouse has opened it already, so its click must not close it; detail is 0 for a key */}
      <button type="button" aria-label={data.kit.title} aria-expanded={open} aria-controls={id} onClick={(e) => setOpen((o) => !o || (e.detail > 0 && matchMedia("(hover: hover)").matches))}>
        <i aria-hidden="true">i</i>
      </button>
      <span id={id} className="gv-in" role="group" aria-label={data.kit.title} hidden={!open}>
        <strong>{data.kit.title}</strong>
        {data.kit.list.map((x) => (
          <span key={x}>{x}</span>
        ))}
      </span>
    </span>
  );
}

/** Keys hang on hooks, parcels and servers stand below. The same is said in words beside it. */
const Shelf = ({ gift }: { gift: Gift }) => (
  <div className="gv-shelf" aria-hidden="true">
    {THINGS.map((t) => (
      <div key={t} className={`gv-row gv-row-${t}`}>
        {Array.from({ length: Math.min(gift[t], DRAWN[t]) }, (_, n) => (
          <span key={n}>
            <Art name={ITEMS[t].art as ArtName} />
          </span>
        ))}
        {gift[t] > DRAWN[t] && <b>&times; {gift[t].toLocaleString("en-GB")}</b>}
      </div>
    ))}
  </div>
);

const Heart = () => (
  <svg className="gv-heart" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
    <path d="M12 21s-9-5.6-9-12.2A5 5 0 0 1 12 6a5 5 0 0 1 9 2.8C21 15.4 12 21 12 21z" fill="currentColor" />
  </svg>
);

type AidProps = { home: Home; setHome: (h: Home) => void; aid: boolean; setAid: (on: boolean) => void; sum: number; often: Often };

// The declaration has what HMRC asks for in its detailed guidance, chapter 3.6 and 3.9: name, home address, the
// charity's name, which gifts it covers, that they are Gift Aid donations, and who pays if too little tax was paid.
function GiftAid({ home, setHome, aid, setAid, sum, often }: AidProps) {
  const uk = home === "uk";
  return (
    <section className="gv-aid" aria-labelledby="gv-aid-t">
      <h2 id="gv-aid-t">Make it a quarter bigger, for free</h2>
      <p>
        If you pay tax in the UK, Gift Aid lets us claim 25p more for every £1 you give.{sum > 0 && ` Your ${pounds(sum)} becomes ${pounds(sum + giftAid(sum))}.`} It costs you nothing.
      </p>
      <fieldset className="choice">
        <legend>Do you live in the UK?</legend>
        {(
          [
            ["uk", "Yes"],
            ["abroad", "No"],
            ["abroad-tax", "No, but I pay tax in the UK"],
          ] as const
        ).map(([v, l]) => (
          <label key={v}>
            <input type="radio" name="home" required checked={home === v} onChange={() => setHome(v)} /> {l}
          </label>
        ))}
      </fieldset>
      {home === "abroad" && <p>Thank you for giving from abroad. Gift Aid is only for people who pay UK tax, so there is nothing more to fill in.</p>}
      {(uk || home === "abroad-tax") && (
        <>
          <label className="consent gv-yes">
            <input type="checkbox" checked={aid} onChange={(e) => setAid(e.target.checked)} />
            <span>
              <strong>Yes, add Gift Aid to my gift</strong>
              <br />I pay UK Income Tax or Capital Gains Tax, and this is my own money. It does not come from a company, a collection or somebody else.
            </span>
          </label>
          {aid && (
            <div className="gv-details contact">
              <div className="contact-row gv-names">
                <label>
                  Title (optional)
                  <input name="title" autoComplete="honorific-prefix" maxLength={20} />
                </label>
                <label>
                  First name
                  <input name="first" autoComplete="given-name" maxLength={80} required />
                </label>
                <label>
                  Surname
                  <input name="last" autoComplete="family-name" maxLength={80} required />
                </label>
              </div>
              <label>
                {uk ? "Home address: house number or name, and street" : "Full home address, with the country"}
                <textarea name="address" rows={uk ? 2 : 4} autoComplete="street-address" maxLength={400} required />
              </label>
              {uk && (
                <div className="contact-row">
                  <label>
                    Town or city
                    <input name="town" autoComplete="address-level2" maxLength={80} required />
                  </label>
                  <label>
                    Postcode
                    <input name="postcode" autoComplete="postal-code" maxLength={10} required pattern="\s*[A-Za-z]{1,2}[0-9][A-Za-z0-9]?\s*[0-9][A-Za-z]{2}\s*" title="A UK postcode, such as SW1A 1AA" />
                  </label>
                </div>
              )}
              <label className="consent">
                <input type="checkbox" name="declaration" required />
                <span>
                  I want {data.charity} to treat {often === "once" ? "this gift, and any I make from today" : "this gift, every payment that follows it, and any other I make from today"}, as Gift Aid donations until I say otherwise. I understand that if I pay less Income Tax or Capital Gains Tax in a tax year than the Gift Aid claimed on all my donations in that year, to all charities, it is my responsibility to pay the difference.
                </span>
              </label>
              <p className="contact-hint gv-tell">
                Please tell us if you want to cancel this, change your name or address, or no longer pay enough tax. We share these details with HMRC to claim Gift Aid. <Link href="/privacy">Privacy Policy</Link>
              </p>
            </div>
          )}
        </>
      )}
    </section>
  );
}
