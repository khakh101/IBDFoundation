import { SITE_LIVE } from "@/lib/review";

export const DraftNote = () => (SITE_LIVE ? null : <p className="j-note">Draft, awaiting medical review.</p>);
