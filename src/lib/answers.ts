import journey from "../../content/journey.json";
import type { Answer } from "@/journey/questions";

/** The questions the journey suggests, with our short answers. */
export const ANSWERS: Record<string, Answer> = Object.fromEntries(journey.stops.map(({ question, answer: { text, href, label } }) => [question, { text, href, label }]));
