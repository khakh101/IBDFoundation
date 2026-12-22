import "server-only";
import { createHash, createSign } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { PKPass } from "passkit-generator";
import { SITE } from "./mail";
import { SITE_LIVE } from "./review";

// The toilet card for Apple Wallet and Google Wallet. Each button appears once the foundation's own
// developer account is set up (docs/NEEDS.md).
export type Holder = { name: string; email: string; until: string };
const env = (k: string) => (process.env[k] ?? "").replaceAll("\\n", "\n");
const set = (...keys: string[]) => keys.every((k) => process.env[k]);
export const wallets = () => ({
  apple: set("APPLE_PASS_TYPE_ID", "APPLE_TEAM_ID", "APPLE_PASS_CERT", "APPLE_PASS_KEY", "APPLE_WWDR"),
  google: set("GOOGLE_WALLET_ISSUER", "GOOGLE_WALLET_EMAIL", "GOOGLE_WALLET_KEY"),
});

const ASK = "Please help. I have a medical condition and need to use a toilet urgently.";
const say = (d: string) => new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" }).format(new Date(d));
/** The same card replaces itself when it is added again. The key makes the number impossible to guess from an address. */
const number = (h: Holder, key: string) => createHash("sha256").update(h.email + key).digest("hex").slice(0, 32);

export async function applePass(h: Holder) {
  const pic = (f: string) => readFile(path.join(process.cwd(), "public/brand/wallet", f));
  const [icon, icon2, icon3, logo, logo2] = await Promise.all(["icon.png", "icon@2x.png", "icon@3x.png", "logo.png", "logo@2x.png"].map(pic));
  const pass = new PKPass(
    { "icon.png": icon, "icon@2x.png": icon2, "icon@3x.png": icon3, "logo.png": logo, "logo@2x.png": logo2 },
    { signerCert: env("APPLE_PASS_CERT"), signerKey: env("APPLE_PASS_KEY"), signerKeyPassphrase: process.env.APPLE_PASS_PHRASE, wwdr: env("APPLE_WWDR") },
    {
      passTypeIdentifier: env("APPLE_PASS_TYPE_ID"), teamIdentifier: env("APPLE_TEAM_ID"), serialNumber: number(h, env("APPLE_PASS_KEY")),
      organizationName: "IBD Foundation", description: "Toilet card", logoText: "IBD Foundation",
      backgroundColor: "rgb(253,236,239)", foregroundColor: "rgb(27,58,92)", labelColor: "rgb(27,58,92)", sharingProhibited: true,
    },
  );
  pass.type = "generic";
  pass.primaryFields.push({ key: "ask", label: "PLEASE HELP", value: "I need a toilet urgently" });
  pass.secondaryFields.push({ key: "name", label: "MEMBER", value: h.name }, { key: "until", label: "UNTIL", value: say(h.until) });
  pass.backFields.push({ key: "all", label: "What this card says", value: ASK }, { key: "note", label: "Good to know", value: "Shops and cafés do not have to agree, but many do." });
  pass.setExpirationDate(new Date(`${h.until}T23:59:59Z`));
  return pass.getAsBuffer();
}

const text = (value: string) => ({ defaultValue: { language: "en-GB", value } });
export function googleLink(h: Holder) {
  const issuer = env("GOOGLE_WALLET_ISSUER");
  const card = {
    id: `${issuer}.${number(h, env("GOOGLE_WALLET_KEY"))}`, classId: `${issuer}.toilet-card`, state: "ACTIVE", hexBackgroundColor: "#1B3A5C",
    cardTitle: text("IBD Foundation"), subheader: text("Please help"), header: text("I need a toilet urgently"),
    textModulesData: [{ id: "name", header: "Member", body: h.name }, { id: "until", header: "Until", body: say(h.until) }, { id: "all", header: "What this card says", body: ASK }],
    validTimeInterval: { end: { date: `${h.until}T23:59:59Z` } },
    // Google fetches the picture itself, which works once the site is public
    ...(SITE_LIVE && { logo: { sourceUri: { uri: `${SITE}/brand/wallet/icon@3x.png` } } }),
  };
  const part = (o: object) => Buffer.from(JSON.stringify(o)).toString("base64url");
  const body = `${part({ alg: "RS256", typ: "JWT" })}.${part({ iss: env("GOOGLE_WALLET_EMAIL"), aud: "google", typ: "savetowallet", iat: Math.floor(Date.now() / 1000), payload: { genericClasses: [{ id: `${issuer}.toilet-card` }], genericObjects: [card] } })}`;
  return `https://pay.google.com/gp/v/save/${body}.${createSign("RSA-SHA256").update(body).sign(env("GOOGLE_WALLET_KEY"), "base64url")}`;
}
