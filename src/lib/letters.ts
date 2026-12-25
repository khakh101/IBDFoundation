import type { Letter } from "./mail";
import { MATERIALS, share, type Amounts } from "./materials";

// What we write back after a form. Never repeat what somebody typed: anyone can enter anyone's address,
// and a message may say something about their health.
const URGENT = "We cannot give medical advice by email. If you feel very unwell, call NHS 111, or 999 in an emergency.";

/** `path`: the signed link that proves the address is theirs */
export const newsletter = (path: string | null): Letter => ({
  subject: path ? "Please confirm your newsletter signup" : "Your newsletter signup",
  lines: ["Thank you for signing up to our newsletter.", ...(path ? ["Please confirm that this is your address. We send you nothing before that."] : []), "It is free, and you can stop it at any time."],
  ...(path && { link: { label: "Confirm my address", path } }),
});

export const contact = (topic: string): Letter =>
  topic === "professional"
    ? { subject: "We have your application", lines: ["Thank you for applying for professional membership.", "We check your details on the public register, then write to you about payment and your login."] }
    : { subject: "We have your message", lines: ["Thank you for writing to us. Your message has arrived, and someone from our team will read it and reply.", URGENT] };

/** Anyone can enter anyone's address, so it does not say why they joined or what that means for their kit. */
export const welcome = (kit: boolean): Letter => ({
  subject: "Welcome to IBD Foundation",
  title: "Welcome. We are glad you are here.",
  art: "welcome",
  lines: [
    "Thank you for joining. You are now part of a community that looks out for one another. Your membership is free and lasts one year.",
    "One small step is left: choose a password, and your account is open.",
  ],
  link: { label: "Choose my password", path: "/sign-in/new" },
  box: {
    title: "Waiting for you inside",
    rows: [
      ...(kit ? [{ art: "packs", title: "Your IBD kit", text: "It is on our list to post." }] : []),
      { art: "booklets", title: "Leaflets and charts", text: "PDFs to type into or print, from a stool chart to a flare plan.", path: "/members/leaflets" },
      { art: "diary", title: "Your diary and tools", text: "Keep track of your days, your weight and your medicines.", path: "/members" },
      { art: "chat", title: "Live chat", text: "Write to our volunteers when you want to talk to somebody.", path: "/members/chat" },
      { art: "events", title: "Events", text: "Talks and meet-ups, for you and the people close to you.", path: "/community/events" },
    ],
  },
  after: [URGENT],
});

/** To somebody whose year is ending or has ended. This goes to real members only, so it may use their name. */
export const renewal = (first: string, until: string, ended: boolean): Letter => ({
  subject: ended ? "Your membership has ended. Come back any time" : `Your membership ends on ${until}`,
  title: ended ? "We kept your place" : "Stay with us for another year?",
  art: "renew",
  lines: [
    `Hello ${first},`,
    ended ? `Your membership ended on ${until}. We would love to have you back.` : `Your year with us ends on ${until}. We would love you to stay.`,
    "Renewing is free and takes one minute: log in and press one button. That is all.",
  ],
  link: { label: "Renew for a year, free", path: "/members" },
  box: {
    title: ended ? "What you get back" : "What you keep",
    rows: [
      { art: "phone", title: "Your card", text: "On your phone, valid for another year." },
      { art: "diary", title: "Your diary and tools", text: "And everything you have saved in your account." },
      { art: "chat", title: "Live chat", text: "Volunteers who listen." },
      { art: "booklets", title: "Leaflets and charts", text: "Ready to type into or print." },
    ],
  },
  after: ["Every member makes our voice stronger, for the people who are diagnosed tomorrow.", "Would you rather not stay? Then you do not need to do anything. You can also delete your details under \"My details\" in your account."],
  end: "You get this email because you are a member of IBD Foundation and your year is ending. We write at most twice about it.",
});

/** From a founder to a doctor. */
export const invitation = (name: string): Letter => ({
  subject: "An invitation to review our medical pages",
  title: "Will you check our pages?",
  art: "news",
  lines: [
    `Hello ${name},`,
    "IBD Foundation would like you to join as a medical reviewer. You check whether our texts are correct, and approve them or tell us what to change.",
    "Press the button and enter this email address. We then send you a second email, where you choose your password.",
  ],
  link: { label: "Open my account", path: "/sign-in/new" },
  box: {
    title: "How it works",
    rows: [
      { art: "phone", title: "1. Tell us who you are", text: "Your full name, a photo, your GMC number, your role and any conflicts of interest." },
      { art: "booklets", title: "2. Read a text with its sources", text: "Pick any page. You do not have to do them all." },
      { art: "chat", title: "3. Approve it, or ask for changes", text: "Write what should change, with links to the papers." },
    ],
  },
  end: "You get this email because a founder of IBD Foundation invited you. If you did not expect it, you can ignore it.",
});

// about the live chat, to the team and to the member; never what was written
export const chatWaiting: Letter = {
  subject: "A member is waiting in the live chat",
  lines: ["A member has written in the live chat, and nobody was at the desk.", "Please log in and answer when you can. We send this at most once in 15 minutes, so more than one member may be waiting."],
  link: { label: "Open the live chat", path: "/staff?show=chat" },
  end: "You get this email because you can answer the live chat for IBD Foundation. A founder can change that.",
};
export const chatAnswer: Letter = {
  subject: "You have an answer in the live chat",
  lines: ["Our team has answered you in the live chat. Log in to read it.", URGENT],
  link: { label: "Read the answer", path: "/members/chat" },
  end: "You get this email because you wrote to us in the live chat of your account.",
};

export const materials = (amounts: Amounts, contribution: number): Letter => ({
  subject: "We have your request for materials",
  lines: [
    "Thank you. This is what you asked for:",
    MATERIALS.filter((m) => amounts[m.id]).map((m) => `${amounts[m.id]} x ${m.name}`).join("\n"),
    `Help with the cost: ${share(contribution)}`,
    "We will contact you to confirm before we post anything. It can take longer when stock or funding is short.",
  ],
  link: { label: "See your requests", path: "/professionals/materials" },
});
