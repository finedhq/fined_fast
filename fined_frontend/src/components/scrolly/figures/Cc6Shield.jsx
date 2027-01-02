// Module A, Chapter 4: sort six risks, see the pattern, find who needs life
// cover. The two life plans and the 30-day return play by themselves.
// Saved as state.shield = { placed, done, who }.
import { motion, useReducedMotion } from "motion/react";
import { PiBabyFill, PiDeviceMobileFill, PiEarSlashFill, PiFirstAidFill, PiHeartFill, PiMotorcycleFill, PiThermometerFill, PiUmbrellaFill, PiUserFill, PiUsersFill } from "react-icons/pi";
import SortBoard from "./SortBoard";
import { NONE, SPRING } from "./waMotion";
import { saver, stepAt } from "./waState";
import { Badge, Out, Pick } from "./cc6Kit";
import { FreeLook, LifePlans } from "./cc6Scenes";

const ZONES = [{ id: "insure", label: "Insure" }, { id: "save", label: "Save for it" }, { id: "live", label: "Live with it" }];
const CARDS = [
  { id: "hospital", label: "Hospital stay, ₹2,00,000", short: "Hospital stay", ok: ["insure"], x: 18, y: 26, icon: PiFirstAidFill },
  { id: "screen", label: "Broken phone screen, ₹6,000", short: "Phone screen", ok: ["save"], x: 74, y: 64, icon: PiDeviceMobileFill },
  { id: "hurt", label: "His scooter hurts someone", short: "Hurts someone", ok: ["insure"], x: 45, y: 36, icon: PiMotorcycleFill },
  { id: "buds", label: "Lost earphones, ₹1,500", short: "Earphones", ok: ["save", "live"], x: 46, y: 74, icon: PiEarSlashFill },
  { id: "income", label: "His family loses his income", short: "Family income", ok: ["insure"], x: 74, y: 26, icon: PiHeartFill },
  { id: "cold", label: "Doctor visit for a cold, ₹800", short: "A cold", ok: ["live", "save"], x: 87, y: 84, icon: PiThermometerFill },
];
const WHO = {
  single: { label: "Single, parents earn", people: [[PiUserFill, "Arjun"]], out: "Nobody's rent or food stops. Life cover can wait.", needs: false },
  mum: { label: "Supports his mother", people: [[PiUserFill, "Arjun"], [PiUsersFill, "His mother"]], out: "Her rent and food stop with his salary. This is what life cover is for.", needs: true },
  kid: { label: "Married, one child", people: [[PiUserFill, "Arjun"], [PiUsersFill, "His wife"], [PiBabyFill, "Their child"]], out: "Years of school and home costs depend on his salary. Life cover could replace it.", needs: true },
};

export default function Cc6Shield({ step, steps, state = {}, onState }) {
  const at = stepAt(step, 4);
  const s = state.shield || {};
  const save = saver(onState, "shield");
  const reduce = useReducedMotion();
  const placed = s.placed || {};
  const right = CARDS.filter((c) => c.ok.includes(placed[c.id])).length;
  const who = WHO[s.who] || WHO.single;
  const guessed = state.guesses?.[steps?.[3]?.step_id] !== undefined;

  if (at === 0)
    return (
      <div className="wf-figure">
        <SortBoard cards={CARDS} zones={ZONES} placed={placed} done={!!s.done} onPlace={(c, z) => save({ placed: { ...placed, [c]: z } })} onDone={() => save({ done: true })} />
        {s.done && <Out>Sorted. Scroll on to see where each one sits.</Out>}
      </div>
    );
  if (at === 1)
    return (
      <div className="wf-figure">
        <div className="cc6-map" role="img" aria-label="Six risks placed by size of loss and how often they happen">
          <i className="is-y">Bigger loss</i><i className="is-x">Happens more often</i><b className="is-in">Insure</b><b className="is-sv">Save or live with it</b>
          {CARDS.map((c, i) => {
            const Icon = c.icon;
            return (
              <motion.div key={c.id} className={s.done && !c.ok.includes(placed[c.id]) ? "is-miss" : ""} style={{ left: `${c.x}%`, top: `${c.y}%` }} initial={reduce ? false : { scale: 0, y: 30 }} animate={{ scale: 1, y: 0 }} transition={reduce ? NONE : { ...SPRING, delay: i * 0.12 }}>
                <span><Icon aria-hidden="true" /></span><small>{c.short}</small>
              </motion.div>
            );
          })}
        </div>
        <Out>{s.done ? `${right} of your 6 picks match this map.${right < 6 ? " The red ones sat somewhere else." : ""}` : "The higher the card, the more insurance helps."}</Out>
      </div>
    );
  if (at === 2)
    return (
      <div className="wf-figure">
        <Pick label="Arjun's situation" value={s.who || "single"} onPick={(v) => save({ who: v })} options={Object.entries(WHO).map(([id, w]) => ({ id, label: w.label }))} />
        <div className="cc6-family">
          {who.people.map(([Icon, label], i) => <Badge key={`${label}${s.who}`} icon={Icon} label={label} tone={i ? "amber" : "violet"} pulse={i > 0} />)}
          <motion.div key={s.who || "single"} className={`cc6-umb${who.needs ? " is-on" : ""}`} initial={reduce ? false : { y: -24, opacity: 0, rotate: -12 }} animate={{ y: 0, opacity: who.needs ? 1 : 0.25, rotate: 0 }} transition={reduce ? NONE : SPRING}><PiUmbrellaFill aria-hidden="true" /><small>Life cover</small></motion.div>
        </div>
        <Out>{who.out}</Out>
      </div>
    );
  if (at === 3) return <LifePlans guessed={guessed} />;
  return <FreeLook />;
}
