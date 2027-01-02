// The painted wheel: about 20 wedges, every event at its true share of the
// circle. It turns to the slot the round already holds, so the picture never
// decides the result.
import { motion, useReducedMotion } from "motion/react";
import { PiCoffeeFill, PiDeviceMobileFill, PiFirstAidKitFill, PiStethoscopeFill, PiWarningFill, PiWrenchFill } from "react-icons/pi";
import { RUNS } from "./wheelSlots";

const FILL = { doctor: "#14b8a6", phone: "#38bdf8", repair: "#fb923c", theft: "#171321", hospital: "#ef4444" };
const ICON = { none: PiCoffeeFill, doctor: PiStethoscopeFill, phone: PiDeviceMobileFill, repair: PiWrenchFill, theft: PiWarningFill, hospital: PiFirstAidKitFill };
const at = (deg, r) => [Math.sin((deg * Math.PI) / 180) * r, -Math.cos((deg * Math.PI) / 180) * r].map((v) => v.toFixed(2)).join(" ");

// Start slot of every run, worked out once.
const WEDGES = RUNS.map(([e, n], i) => ({ e, n, from: RUNS.slice(0, i).reduce((s, r) => s + r[1], 0), i }));

export default function Wheel({ angle, ms = 3200 }) {
  const reduce = useReducedMotion();
  return (
    <svg viewBox="-118 -118 236 236" className="km-wheel" role="img" aria-label="A wheel with 100 slots. 68 are quiet, 16 are doctor visits, 8 phone repairs, 6 scooter repairs, 1 theft and 1 hospital stay.">
      <motion.g initial={false} animate={{ rotate: angle }} transition={reduce ? { duration: 0 } : { duration: ms / 1000, ease: [0.1, 0.7, 0.16, 1] }}>
        <circle r="117" fill="none" />
        <circle r="108" fill="#8a1245" /><circle r="108" fill="none" stroke="#ffb600" strokeWidth="2.5" /><circle r="98.5" fill="#ffb600" />
        {WEDGES.map(({ e, n, from, i }) => {
          const a = from * 3.6;
          const b = (from + n) * 3.6;
          const mid = (a + b) / 2;
          const Icon = ICON[e];
          const rare = n === 1;
          return (
            <g key={i}>
              <path d={`M0 0 L${at(a, 96)} A96 96 0 0 1 ${at(b, 96)} Z`} fill={FILL[e] || (i % 4 ? "#4100bc" : "#5b1fd1")} stroke="#ffe9b8" strokeWidth="0.9" />
              <g transform={`rotate(${mid})`}>
                {rare ? (
                  <g transform="translate(0 -103)"><path d="M0 8 V-4" stroke="#fff" strokeWidth="1.6" /><circle r="8.6" cy="-2" fill={FILL[e]} stroke="#fff" strokeWidth="1.8" /><Icon x="-5.5" y="-7.5" width="11" height="11" color="#fff" /></g>
                ) : (
                  <>
                    <Icon x={e === "none" ? -5.5 : n === 3 ? -7.5 : -9.5} y={e === "none" ? -84 : n === 3 ? -88 : -91} width={e === "none" ? 11 : n === 3 ? 15 : 19} height={e === "none" ? 11 : n === 3 ? 15 : 19} color={e === "none" ? "#c7b3ff" : "#171321"} />
                    {e === "none" && <circle cy="-62" r="1.8" fill="#ffb600" />}
                  </>
                )}
              </g>
            </g>
          );
        })}
        {Array.from({ length: 48 }, (_, k) => <path key={k} d="M-4.4 -99.4 H4.4 L0 -106.6 Z" fill={k % 2 ? "#fff3cf" : "#2dd4bf"} transform={`rotate(${k * 7.5 + 3.75})`} />)}
        {/* painted flower round the hub */}
        {Array.from({ length: 16 }, (_, k) => <path key={k} d="M0 -28 Q7 -38 0 -49 Q-7 -38 0 -28 Z" fill={k % 2 ? "#ffb600" : "#ff5c8d"} stroke="#8a1245" strokeWidth=".8" transform={`rotate(${k * 22.5})`} />)}
        <circle r="27" fill="#8a1245" stroke="#ffb600" strokeWidth="2.5" />{Array.from({ length: 8 }, (_, k) => <path key={k} d="M0 0 L-5 -12 L0 -23 L5 -12 Z" fill={k % 2 ? "#ffb600" : "#2dd4bf"} transform={`rotate(${k * 45})`} />)}<circle r="6" fill="#fff3cf" />
      </motion.g>
    </svg>
  );
}
