import Link from "next/link";
// The interactive or drawn parts a written page can ask for, by name.
import { CrohnsTypes, ColitisExtent, Microscope } from "./Walls";
import { DaysGuide } from "./DaysGuide";
import { Events, Faq, Reviews } from "./Lists";
import { GlossaryList } from "./GlossaryList";
import { Passage } from "./Passage";
import { Planner } from "./Planner";
import { StoolChart } from "./StoolChart";
import { FundraiseIdeas, ResearchSteps } from "./Extras";
import { FundraisePack, ProKit, WelcomeKit } from "./WelcomeKit";
import { DonatePage } from "./DonatePage";
import { JoinForm } from "./JoinForm";

const WIDGETS: Record<string, () => React.ReactNode> = {
  donate: () => <DonatePage />,
  "fundraise-pack": () => <FundraisePack />,
  "fundraise-ideas": () => <FundraiseIdeas />,
  "research-steps": () => <ResearchSteps />,
  planner: () => <Planner />,
  glossary: () => <GlossaryList />,
  days: () => <DaysGuide />,
  faq: () => <Faq />,
  events: () => <Events />,
  reviews: () => <Reviews />,
  "welcome-kit": () => <WelcomeKit />,
  "stool-chart": () => <StoolChart />,
  "pro-kit": () => <ProKit />,
  "join-form": () => (
    <>
      <div className="when-out">
        <JoinForm />
      </div>
      <p className="join when-in">
        You are logged in. <Link href="/members">Go to my account</Link>
      </p>
    </>
  ),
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
