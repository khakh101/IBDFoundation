"use client";
import Link from "next/link";
import { useRef } from "react";

/** Behind a button, so that nobody reading over a shoulder learns about the condition. */
export function MemberCard({ name, until, wallet, ibd }: { /** without it, a simple card that does not ask for a toilet */ ibd: boolean; name: string; until: string | null; wallet: { apple: boolean; google: boolean } }) {
  const ref = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" className="card-open" aria-haspopup="dialog" onClick={() => ref.current?.showModal()}>
        <svg viewBox="0 0 48 34" width="58" height="41" aria-hidden="true">
          <rect x="1.5" y="1.5" width="45" height="31" rx="5" fill="#fff" stroke="currentColor" strokeWidth="3" />
          <path d="M3 9h42" stroke="#E86A7A" strokeWidth="7" />
          <path d="M9 20h17M9 26h11" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        </svg>
        <span>
          <strong>Show my card</strong>
          {ibd ? "For when you need a toilet urgently" : "Your member card"}
        </span>
      </button>
      {/* a click beside the card closes it too */}
      <dialog ref={ref} className="card-pop" aria-labelledby="card-ask" onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}>
        <div className="card-face">
          <div className="card-top">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/ibd-logo-icon.svg" width={44} height={60} alt="" />
            <span>IBD Foundation</span>
          </div>
          <p className="card-ask" id="card-ask">
            {ibd ? "Please help. I have a medical condition and need to use a toilet urgently." : "I stand beside people with IBD."}
          </p>
          <p className="card-name">
            <strong>{name}</strong>
            {until ? `Member until ${until}` : "Member"}
          </p>
        </div>
        <form method="dialog">
          <button className="btn card-close">Close</button>
        </form>
      </dialog>
      {ibd && (wallet.apple || wallet.google) && (
        <div className="wallets">
          {wallet.apple && (
            <Link className="btn" prefetch={false} href="/api/wallet/apple">
              Add to Apple Wallet
            </Link>
          )}
          {wallet.google && (
            <Link className="btn" prefetch={false} href="/api/wallet/google">
              Add to Google Wallet
            </Link>
          )}
          <p>Your name and the date go to Apple or Google with the card.</p>
        </div>
      )}
    </>
  );
}
