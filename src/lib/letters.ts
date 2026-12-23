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

export const welcome = (kit: boolean): Letter => ({
  subject: "Welcome to IBD Foundation",
  lines: [
    "Thank you for joining. Your membership is free and lasts one year.",
    ...(kit ? ["You asked for the welcome kit. It is on our list to post."] : []),
    "To log in for the first time, choose a password. After that you log in with your email address and password.",
  ],
  link: { label: "Choose a password", path: "/sign-in/new" },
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
