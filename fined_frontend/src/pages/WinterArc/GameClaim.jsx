// Money Ladder points on the hub (migration 028). The /play game leaves its
// code in this browser (and the join form can take it typed in); once the
// person is a member, the hub sends it and says how it went. The code is
// cleared once the backend has answered for good (claimed, already used,
// not a code), and kept for a retry only when the request didn't get through.
import { useEffect, useState } from "react";
import { PiCheckBold, PiInfoBold, PiXBold } from "react-icons/pi";
import { claimWinterArcGame } from "../../services/api";
import { pendingCode, setPendingCode } from "../Play/gameCode";
import { RUSH_POINTS } from "./ReferralRush";
import "./GameClaim.css";

let sending = null; // one request per page, even if the hub renders twice

export default function GameClaim({ onClaimed }) {
  const [note, setNote] = useState(null);

  useEffect(() => {
    const code = pendingCode();
    if (!code) return undefined;
    let live = true;
    if (!sending) sending = claimWinterArcGame(code);
    sending
      .then((res) => {
        setPendingCode("");
        if (!live) return;
        setNote({ ok: true, text: res.new ? `+${res.claimed} ${RUSH_POINTS} from the Money Ladder are yours.` : `Your Money Ladder points (${res.claimed}) are already in.` });
        onClaimed?.();
      })
      .catch((err) => {
        const msg = err?.message || "";
        const final = /once per person|already been claimed|isn't a Money Ladder code|could be claimed till/i.test(msg);
        if (final) setPendingCode("");
        else sending = null;
        if (live) setNote({ ok: false, text: final ? msg : "We couldn't add your Money Ladder points just now. Reload this page to try again." });
      });
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!note) return null;
  return (
    <section className={`wa-game-claim ${note.ok ? "is-ok" : "is-info"}`} role="status">
      <span className="wa-game-claim-icon">{note.ok ? <PiCheckBold aria-hidden="true" /> : <PiInfoBold aria-hidden="true" />}</span>
      <p>{note.text}</p>
      <button type="button" onClick={() => setNote(null)} aria-label="Hide this message">
        <PiXBold aria-hidden="true" />
      </button>
    </section>
  );
}
