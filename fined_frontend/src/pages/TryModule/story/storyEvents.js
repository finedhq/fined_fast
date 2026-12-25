// The analytics events for one move through the /try story: compares the last
// progress ({ reached, checks, points }) with the new one. Each fires once a visit.
//   try_start      the first step is on screen
//   try_challenge  a challenge is answered { challenge: 1-4, correct: yes/no }
//   try_complete   the end is reached { points, answered }
// (The sign-up button sends try_signup_click from TryStory.jsx.)
export function storyEvents(cards, before, now) {
  const was = before || { reached: {}, checks: {}, points: 0 };
  const slugOf = (type) => cards.find((c) => c.card_template === type)?.slug;
  const isNew = (slug) => !!now.reached[slug] && !was.reached[slug];
  const events = [];
  if (isNew(slugOf("hero"))) events.push(["try_start", {}]);
  cards
    .filter((c) => c.card_template === "quiz")
    .forEach((c, i) => {
      if (now.checks[c.slug] != null && was.checks[c.slug] == null) {
        events.push(["try_challenge", { challenge: i + 1, correct: now.points > was.points ? "yes" : "no" }]);
      }
    });
  if (isNew(slugOf("completion"))) events.push(["try_complete", { points: now.points, answered: Object.keys(now.checks).length }]);
  return events;
}
