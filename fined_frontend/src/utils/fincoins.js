// FinCoin defaults per card type, used when a card has no allotted_fincoins
// (in modules whose questions the server doesn't mark one try at a time).
// Must match DEFAULT_FINCOINS in fined_backend/app/services/course_coins.py.
export const DEFAULT_FINCOINS = {
  cinematic: 0,
  concept: 2,
  chart: 2,
  scenario: 3,
  risk_spectrum: 2,
  slider_calculator: 2,
  pill_selector: 3,
  interactive: 2,
  quiz: 10,
  completion: 0,
  narrative: 0,
  hero: 0,
  model: 10,
};

// Cards saved before FinCoins replaced FinStars carry allotted_finstars.
export function getCardFincoins(cardData, cardTemplate) {
  const val = cardData?.allotted_fincoins ?? cardData?.allotted_finstars;
  if (val === null || val === undefined) return DEFAULT_FINCOINS[cardTemplate] ?? 2;
  return val;
}
