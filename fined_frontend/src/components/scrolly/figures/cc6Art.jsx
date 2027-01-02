// Shared drawings for the college course (lesson figures, game, week page):
// one Arjun, one mother, one scooter. People stand with their feet on (0,0)
// and are about 210 tall; scale the <g> around them.
const SKIN = "#b0713f";
const SHADE = "#8f5730";
const HAIR = "#1d1526";

/** Arjun. mood: ok | happy | worried | sick | hurt */
export function Arjun({ mood = "ok", shirt = "#ffb600", arms = "down", glasses = false }) {
  const low = mood === "worried" || mood === "sick" || mood === "hurt";
  return (
    <g>
      <ellipse cy="1" rx="36" ry="6" fill="#171321" opacity=".16" />
      <path d="M-22 -84 L-20 -8 H-3 L0 -66 L3 -8 H20 L22 -84 Z" fill="#2f3d78" />
      <path d="M-26 0 q0 -12 12 -12 h11 v12 Z M26 0 q0 -12 -12 -12 h-11 v12 Z" fill="#fff" /><path d="M-26 -3 H-3 V0 H-26 Z M26 -3 H3 V0 H26 Z" fill="#ef4444" />
      <path d={arms === "up" ? "M-26 -136 Q-46 -150 -44 -178" : "M-26 -136 Q-40 -112 -35 -86"} stroke={shirt} strokeWidth="15" strokeLinecap="round" fill="none" />
      <circle cx={arms === "up" ? -44 : -34} cy={arms === "up" ? -188 : -76} r="7.5" fill={SKIN} />
      {mood === "hurt" ? <><path d="M26 -136 Q42 -116 30 -100 L0 -104" stroke={shirt} strokeWidth="15" strokeLinecap="round" fill="none" /><path d="M-18 -148 L34 -92 L-8 -94 Z" fill="#fff" /><circle cx="-4" cy="-101" r="7.5" fill={SKIN} /></>
        : <><path d={arms === "up" ? "M26 -136 Q46 -150 44 -178" : "M26 -136 Q40 -112 35 -86"} stroke={shirt} strokeWidth="15" strokeLinecap="round" fill="none" /><circle cx={arms === "up" ? 44 : 34} cy={arms === "up" ? -188 : -76} r="7.5" fill={SKIN} /></>}
      <path d="M-30 -140 Q-16 -150 0 -150 Q16 -150 30 -140 L25 -78 H-25 Z" fill={shirt} /><path d="M-11 -150 L0 -136 L11 -150 Z" fill={SHADE} /><path d="M-25 -88 H25 V-78 H-25 Z" fill="#171321" opacity=".14" />
      {mood === "sick" && <path d="M-36 -144 Q0 -160 36 -144 L40 -92 Q20 -104 0 -92 Q-20 -104 -40 -92 Z" fill="#60a5fa" />}
      <rect x="-8" y="-162" width="16" height="16" rx="6" fill={SHADE} />
      <circle cx="-24" cy="-183" r="5" fill={SKIN} /><circle cx="24" cy="-183" r="5" fill={SKIN} />
      <path d="M-24 -190 Q-25 -155 0 -155 Q25 -155 24 -190 Q24 -212 0 -212 Q-24 -212 -24 -190" fill={SKIN} />
      <path d="M-26 -186 Q-33 -218 -4 -223 Q28 -227 27 -187 Q23 -199 16 -203 Q0 -194 -17 -202 Q-23 -197 -26 -186 Z" fill={HAIR} />
      <g stroke={HAIR} strokeWidth="2.6" strokeLinecap="round" fill="none"><path d={low ? "M-15 -189 L-6 -193 M15 -189 L6 -193" : "M-15 -192 Q-10 -196 -6 -192 M15 -192 Q10 -196 6 -192"} /></g>
      {mood === "happy" ? <g stroke={HAIR} strokeWidth="2.8" strokeLinecap="round" fill="none"><path d="M-14 -182 Q-10 -187 -6 -182 M14 -182 Q10 -187 6 -182" /></g> : <><ellipse cx="-10" cy="-183" rx="2.8" ry="3.6" fill={HAIR} /><ellipse cx="10" cy="-183" rx="2.8" ry="3.6" fill={HAIR} /></>}
      <path d="M0 -181 q3 5 -1 7" stroke={SHADE} strokeWidth="2.2" fill="none" strokeLinecap="round" />
      {low ? <path d="M-7 -163 Q0 -169 7 -163" stroke="#5b2a1a" strokeWidth="2.8" fill="none" strokeLinecap="round" /> : <path d="M-9 -169 Q0 -158 9 -169 Z" fill="#fff" stroke="#5b2a1a" strokeWidth="1.6" strokeLinejoin="round" />}
      {glasses && <g fill="none" stroke={HAIR} strokeWidth="2.4"><circle cx="-10" cy="-183" r="8" /><circle cx="10" cy="-183" r="8" /><path d="M-2 -183 h4" /></g>}
      {mood === "sick" && <><path d="M3 -165 L20 -172" stroke="#fff" strokeWidth="5" strokeLinecap="round" /><circle cx="21" cy="-172" r="3.4" fill="#ef4444" /><circle cx="-16" cy="-174" r="4.5" fill="#ef4444" opacity=".35" /><circle cx="16" cy="-178" r="4.5" fill="#ef4444" opacity=".35" /></>}
      {mood === "hurt" && <path d="M-25 -200 L24 -210 L26 -202 L-25 -191 Z" fill="#fff" />}
    </g>
  );
}

export function Mother() {
  return (
    <g>
      <ellipse cy="1" rx="34" ry="6" fill="#171321" opacity=".16" />
      <path d="M-22 -138 Q0 -148 22 -138 L34 0 H-34 Z" fill="#0f9d8a" /><path d="M-33 -10 H33 L34 0 H-34 Z" fill="#ffb600" />
      <path d="M-22 -138 Q-36 -118 -32 -92" stroke="#c2255c" strokeWidth="13" strokeLinecap="round" fill="none" /><circle cx="-31" cy="-84" r="6.5" fill={SKIN} /><path d="M-36 -93 h9" stroke="#ffb600" strokeWidth="3" />
      <path d="M22 -140 Q-4 -120 -24 -88 L34 -60 L30 -130 Z" fill="#12b5a0" /><path d="M22 -140 Q-4 -120 -24 -88 L-18 -84 Q2 -114 26 -130 Z" fill="#ffb600" />
      <rect x="-7" y="-156" width="14" height="16" rx="6" fill={SHADE} />
      <circle cx="22" cy="-186" r="11" fill="#4b4358" /><path d="M-22 -184 Q-22 -152 0 -152 Q22 -152 22 -184 Q22 -204 0 -204 Q-22 -204 -22 -184" fill={SKIN} />
      <path d="M-24 -178 Q-28 -210 0 -211 Q28 -210 24 -178 Q20 -196 0 -202 Q-20 -196 -24 -178 Z" fill="#4b4358" /><path d="M-2 -210 Q-16 -204 -21 -186" stroke="#c9c2d4" strokeWidth="2.6" fill="none" />
      <circle cy="-191" r="2.6" fill="#ef4444" /><ellipse cx="-9" cy="-180" rx="2.5" ry="3.2" fill={HAIR} /><ellipse cx="9" cy="-180" rx="2.5" ry="3.2" fill={HAIR} /><path d="M-8 -167 Q0 -159 8 -167" stroke="#5b2a1a" strokeWidth="2.6" fill="none" strokeLinecap="round" />
    </g>
  );
}

/** Scooter facing left, wheels on y=0, about 150 wide from x=0. */
export function Scooter({ color = "#12b5a0" }) {
  return (
    <g>
      <ellipse cx="76" cy="1" rx="78" ry="6" fill="#171321" opacity=".16" />
      <path d="M78 -22 Q72 -62 104 -66 H134 Q152 -62 150 -34 Q148 -20 134 -20 H84 Z" fill={color} /><path d="M92 -38 Q114 -52 142 -44" stroke="#fff" strokeWidth="3" fill="none" opacity=".55" />
      <path d="M88 -72 Q92 -80 104 -79 L140 -76 Q150 -74 146 -66 H94 Q86 -66 88 -72 Z" fill="#2b2338" />
      <path d="M22 -102 L34 -106 Q50 -66 48 -30 H84 V-20 H40 Q34 -22 34 -34 Q36 -70 22 -102 Z" fill={color} /><path d="M12 -26 Q14 -46 36 -40 L38 -24 Z" fill={color} />
      <path d="M26 -106 L44 -116" stroke="#2b2338" strokeWidth="6" strokeLinecap="round" /><circle cx="22" cy="-98" r="8" fill="#ffe08a" stroke="#2b2338" strokeWidth="2.5" />
      {[24, 128].map((x) => <g key={x}><circle cx={x} cy="-16" r="16" fill="#2b2338" /><circle cx={x} cy="-16" r="6.5" fill="#d8d3e2" /></g>)}
      <rect x="146" y="-46" width="9" height="8" rx="2" fill="#ef4444" />
    </g>
  );
}

/** An open umbrella, handle tip near y=50. */
export function Umbrella({ color = "#10b981", size = 1 }) {
  return <g transform={`scale(${size})`}><path d="M-60 0 A60 54 0 0 1 60 0 Q48 -11 40 0 Q30 -11 20 0 Q10 -11 0 0 Q-10 -11 -20 0 Q-30 -11 -40 0 Q-48 -11 -60 0 Z" fill={color} /><path d="M-20 0 Q-16 -40 0 -54 Q16 -40 20 0 Q10 -11 0 0 Q-10 -11 -20 0" fill="#fff" opacity=".28" /><path d="M0 -58 V44 q0 10 -11 8" stroke="#2b2338" strokeWidth="5" fill="none" strokeLinecap="round" /></g>;
}
