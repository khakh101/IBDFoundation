// The interactive or drawn parts a written page can ask for, by name.
import { CrohnsTypes, ColitisExtent, Microscope } from "./Walls";
import { DaysGuide } from "./DaysGuide";
import { Events, Faq, Reviews } from "./Lists";
import { GlossaryList } from "./GlossaryList";
import { Passage } from "./Passage";
import { Planner } from "./Planner";
import { WelcomeKit } from "./WelcomeKit";
import { JoinForm } from "./JoinForm";

const WIDGETS: Record<string, () => React.ReactNode> = {
  planner: () => <Planner />,
  glossary: () => <GlossaryList />,
  days: () => <DaysGuide />,
  faq: () => <Faq />,
  events: () => <Events />,
  reviews: () => <Reviews />,
  "welcome-kit": () => <WelcomeKit />,
  "join-form": () => <JoinForm />,
  "inside-crohns": () => <Passage id="crohns" />,
  "inside-uc": () => <Passage id="uc" />,
  "inside-mc": () => <Passage id="mc" />,
  "crohns-types": () => <CrohnsTypes />,
  "uc-extent": () => <ColitisExtent />,
  microscope: () => (
    <div className="walls walls-one">
      <Microscope />
    </div>
  ),
};

export function Widget({ name }: { name: string }) {
  const make = WIDGETS[name];
  if (!make) throw new Error(`There is no widget called ${name}`);
  return make();
}
