// The forum: a choice with a good case on both sides. Pick a side, write first,
// then see others and answer someone on the other side. The other posts are
// examples, and no vote counts are shown because there are none.
import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import { PiArrowBendDownRightBold, PiCheckCircleFill, PiShieldCheckFill, PiPiggyBankFill } from "react-icons/pi";
import { Arjun } from "../../components/scrolly/figures/cc6Art";
import { useTaskTimer } from "./store";

const SIDES = {
  buy: { name: "Buy his own policy now", best: "Waiting periods start on the day he buys.", icon: PiShieldCheckFill },
  save: { name: "Build his savings first", best: "₹7,500* is almost two months of his savings.", icon: PiPiggyBankFill },
};
const POSTS = [
  { id: "b1", side: "buy", who: "Example student 1", body: "He may change jobs in two years. Between two jobs he could have no cover at all, and that is when one hospital stay would finish his ₹50,000*. I'd buy a small policy now, even if it feels like paying twice." },
  { id: "s1", side: "save", who: "Example student 2", body: "He already has ₹2,00,000* of health cover. But he has only ₹50,000* for everything else. Losing his job, rent, a broken phone: health insurance pays for none of that. I'd save for six months first, then buy." },
  { id: "b2", side: "buy", who: "Example student 3", body: "If he falls ill at 26 and then applies, he has to write it in the form. The insurer may charge more or make him wait. At 22 his form is short. Waiting has a price too, he just can't see it yet." },
  { id: "s2", side: "save", who: "Example student 4", body: "I'd ask HR one question before paying anything: can he move to his own policy when he leaves? If the insurer allows it, waiting costs him much less. If it doesn't, I would change my mind and buy." },
];
const MIN = 120;

function Tag({ side }) {
  const Icon = SIDES[side].icon;
  return <span className={`cc-side-tag is-${side}`}><Icon aria-hidden="true" /> {SIDES[side].name}</span>;
}

export default function ForumPage({ data, patch, base }) {
  useTaskTimer("forum", patch);
  const reduce = useReducedMotion();
  const f = data.forum || {};
  const [draft, setDraft] = useState(f.draft || "");
  const [to, setTo] = useState(null);
  const [reply, setReply] = useState("");
  const short = draft.trim().length < MIN;
  const other = f.side === "buy" ? "save" : "buy";
  const posted = !!f.post;
  const Post = (p) => (
    <article key={p.id} className={`cc-bubble is-${p.side}`}>
      <header><strong>{p.who}</strong><Tag side={p.side} /></header><p>{p.body}</p>
      {(f.replies || []).filter((r) => r.to === p.id).map((r, i) => <div key={i} className="cc-reply"><PiArrowBendDownRightBold aria-hidden="true" /><div><strong>You</strong><p>{r.body}</p></div></div>)}
      {p.side === other && (to === p.id ? (
        <div className="cc-sheet"><label className="cc-field"><span>Your reply</span><small>Say one thing they got right, and one thing you would add.</small><textarea rows={3} autoFocus value={reply} onChange={(e) => setReply(e.target.value)} /></label>
          <div className="cc-row"><button type="button" className="cc-btn" disabled={reply.trim().length < 20} onClick={() => { patch("forum", (x) => ({ replies: [...(x.replies || []), { to: p.id, body: reply.trim() }] })); patch("done", { forum: true }); setReply(""); setTo(null); }}>Post reply</button><button type="button" className="cc-btn is-ghost" onClick={() => setTo(null)}>Cancel</button></div></div>
      ) : <button type="button" className="cc-link" onClick={() => { setTo(p.id); setReply(""); }}>Reply</button>)}
    </article>
  );
  return (
    <div className="cc-wrap cc-forum">
      <header className="cc-head"><h1>Buy now, or save first?</h1><p>Arjun is 22. His office covers his hospital bills up to ₹2,00,000*, for as long as he works there. A policy of his own would cost ₹7,500* a year. He has ₹50,000* saved and adds ₹4,000* a month.</p></header>
      <fieldset className="cc-debate" disabled={posted}>
        <legend>What should he do this year?</legend>
        {["buy", "save"].map((id) => {
          const Icon = SIDES[id].icon;
          return <label key={id} className={`is-${id}${f.side === id ? " is-on" : ""}`}><input type="radio" name="side" checked={f.side === id} onChange={() => patch("forum", { side: id })} /><Icon aria-hidden="true" /><strong>{SIDES[id].name}</strong><span>{SIDES[id].best}</span></label>;
        })}
        <svg viewBox="-60 -232 120 236" aria-hidden="true"><motion.g animate={{ rotate: f.side === "buy" ? -5 : f.side === "save" ? 5 : 0 }} transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 160, damping: 10 }} style={{ transformBox: "fill-box", transformOrigin: "50% 100%" }}><Arjun mood={f.side ? "happy" : "ok"} /></motion.g></svg>
      </fieldset>
      {!posted ? (
        <div className="cc-card cc-sheet">
          <label className="cc-field"><span>{f.side ? `Why should he ${f.side === "buy" ? "buy now" : "save first"}?` : "Pick a side, then say why"}</span><small>Give your reason, and say what would make you change your mind.</small>
            <textarea rows={6} disabled={!f.side} value={draft} onChange={(e) => { setDraft(e.target.value); patch("forum", { draft: e.target.value }); }} /></label>
          <div className="cc-row"><button type="button" className="cc-btn" disabled={short || !f.side} onClick={() => patch("forum", { post: draft.trim() })}>Post my answer</button><span className="cc-muted">{short ? "Write four or five lines. You see other answers after you post." : "You will see other answers after you post."}</span></div>
          <p className="cc-muted">There is no single right answer. Please don't share medical details about yourself or your family.</p>
        </div>
      ) : (
        <>
          <article className={`cc-bubble is-me is-${f.side}`}><header><strong>You</strong>{f.side && <Tag side={f.side} />}</header><p>{f.post}</p></article>
          {data.done?.forum ? <p className="cc-ok" role="status"><PiCheckCircleFill aria-hidden="true" /> You have posted an answer and a reply. <Link to={base}>Back to Week 6</Link></p> : <h2 className="cc-sub">Now answer one person who disagrees with you</h2>}
          {POSTS.filter((p) => p.side === other).map(Post)}
          <h2 className="cc-sub">People on your side</h2>
          {POSTS.filter((p) => p.side !== other).map(Post)}
        </>
      )}
    </div>
  );
}
