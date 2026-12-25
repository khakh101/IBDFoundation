import { SITE_LIVE } from "@/lib/review";

/** Under each stop of the journey, until a doctor has approved its texts. */
export const DraftNote = ({ approved }: { approved: boolean }) => (SITE_LIVE || approved ? null : <p className="j-note">Draft, awaiting medical review.</p>);
