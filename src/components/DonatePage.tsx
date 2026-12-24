import data from "../../content/donate.json";
import { Donate } from "./Donate";

// Previews show the whole page, so that the owner can judge it. The live site shows only what is true today:
// no Gift Aid before HMRC has recognised the charity, and no payment before a provider is connected.
const preview = process.env.VERCEL_ENV === "preview" || process.env.DONATE_PREVIEW === "1";

export const DonatePage = () => <Donate preview={preview} giftAidOn={preview || data.giftAid} />;
