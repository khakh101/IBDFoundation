// Drawn parts of the research and fundraising pages.

const IDEAS = [
  { title: "Do 66 of something", text: "66 people are diagnosed every day. Walk 66 miles in a month, swim 66 lengths, bake 66 cakes or read 66 books with your class." },
  { title: "Tea and cake", text: "Invite friends, neighbours or colleagues, put the kettle on, and ask for a gift per slice." },
  { title: "Quiz night", text: "Teams pay to enter. Add a round about the gut: how many metres long is it? Our journey through the gut has the answer." },
  { title: "Run, walk or ride", text: "Take on an event near you and ask people to sponsor you. Send us a photo in your T-shirt." },
  { title: "At work", text: "A dress-down day, a sweepstake or a lunch. Ask whether your employer will match what you raise." },
  { title: "Instead of presents", text: "Ask for gifts to IBD Foundation for your birthday, wedding or anniversary." },
];

export const FundraiseIdeas = () => (
  <section className="ideas" aria-labelledby="ideas-t">
    <h2 id="ideas-t">Need an idea?</h2>
    <ul>
      {IDEAS.map((i) => (
        <li key={i.title}>
          <h3>{i.title}</h3>
          <p>{i.text}</p>
        </li>
      ))}
    </ul>
  </section>
);

const STEPS = [
  { title: "Ask", text: "One clear question that matters to people with IBD." },
  { title: "Plan", text: "We write down how we will search and judge the studies, before we start." },
  { title: "Search", text: "We look for every study on the question, not only the ones we like." },
  { title: "Check", text: "Two people read each study separately and compare notes." },
  { title: "Combine", text: "We add up the results, and say how sure we can be." },
  { title: "Explain", text: "We publish the answer for doctors, and in plain English for you. It is free to read." },
];

export const ResearchSteps = () => (
  <section className="ideas ideas-steps" aria-labelledby="rs-t">
    <h2 id="rs-t">How we plan to work</h2>
    <ol>
      {STEPS.map((i) => (
        <li key={i.title}>
          <h3>{i.title}</h3>
          <p>{i.text}</p>
        </li>
      ))}
    </ol>
  </section>
);
