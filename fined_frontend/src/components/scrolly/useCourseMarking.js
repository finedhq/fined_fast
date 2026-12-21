// FinCoins in a graded course module (bundle.graded, see
// fined_backend/app/services/course_coins.py): the quick checks arrive without
// their answers, and each try goes to the server, which marks it. A question
// finishes on a right answer or on its 3rd try and pays 10 / 5 / 2 FinCoins
// (once, ever); only then do its answer key and explanation arrive.
//
// Returns null when the module isn't graded (or nothing is saved: preview,
// a visitor's try), else { cards, questions, onAnswer, coins, maxCoins }:
// `cards` = the bundle's cards with each finished question's answer key in.
import { useCallback, useMemo, useState } from "react";
import { answerCourseQuestion } from "../../services/api";

export const COIN_UNIT = "FinCoins";

const tryAgain = (q) =>
  q.on_offer
    ? `Not quite. ${q.tries_left} ${q.tries_left === 1 ? "try" : "tries"} left. A right answer now earns ${q.on_offer} ${COIN_UNIT}.`
    : `Not quite. ${q.tries_left} ${q.tries_left === 1 ? "try" : "tries"} left.`;

export default function useCourseMarking(bundle, enabled, onFinished) {
  const on = enabled && !!bundle?.graded;
  const [questions, setQuestions] = useState(() => (on ? bundle.questions || {} : {}));
  const [keys, setKeys] = useState({}); // card_id -> card_data with the answer key, once finished

  const onAnswer = useCallback(
    async (card, answer) => {
      const id = card.card_id;
      setQuestions((qs) => ({ ...qs, [id]: { ...qs[id], busy: true, pending: answer, error: null } }));
      try {
        const res = await answerCourseQuestion(bundle.module_id, id, answer);
        setQuestions((qs) => ({
          ...qs,
          [id]: { ...res, feedback: res.finished ? null : tryAgain(res), tried: res.finished ? [] : [...(qs[id]?.tried || []), answer] },
        }));
        if (res.finished) {
          setKeys((k) => ({ ...k, [id]: res.card_data }));
          if (res.coins > 0) window.dispatchEvent(new CustomEvent("fincoins-updated", { detail: { added: res.coins } }));
          onFinished?.(card, res.answer ?? answer, res);
        }
      } catch (e) {
        // 409 = already finished (another tab): reload to show it answered
        if (e?.status === 409) {
          window.location.reload();
          return;
        }
        setQuestions((qs) => ({ ...qs, [id]: { ...qs[id], busy: false, pending: null, error: e.message || "Couldn't send your answer. Please try again." } }));
      }
    },
    [bundle?.module_id, onFinished]
  );

  const cards = useMemo(
    () => (bundle?.cards || []).map((c) => (keys[c.card_id] ? { ...c, card_data: keys[c.card_id] } : c)),
    [bundle?.cards, keys]
  );

  return useMemo(() => {
    if (!on) return null;
    const list = Object.values(questions);
    return {
      cards,
      questions,
      onAnswer,
      coins: list.reduce((s, q) => s + (q.coins || 0), 0),
      maxCoins: list.reduce((s, q) => s + (q.worth || 0), 0),
    };
  }, [on, cards, questions, onAnswer]);
}
