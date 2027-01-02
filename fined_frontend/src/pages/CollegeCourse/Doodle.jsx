// Pen sketches: one in the corner of each example page of the notebook, and one
// at each stop of the week's path.
const INK = { fill: "none", stroke: "currentColor", strokeWidth: 3, strokeLinecap: "round", strokeLinejoin: "round" };

export function Doodle({ week }) {
  return (
    <svg className="mnb-doodle" viewBox="0 0 200 150" aria-hidden="true" {...INK}>
      {week === 1 && <><path d="M62 42 Q60 34 70 34 H130 Q140 34 138 42 L134 54 Q152 66 150 92 Q150 134 138 138 H62 Q50 134 50 92 Q48 66 66 54 Z" /><path d="M64 54 H136" /><path d="M52 96 Q100 88 149 96" /><ellipse cx="82" cy="112" rx="13" ry="7" /><ellipse cx="112" cy="116" rx="13" ry="7" /><ellipse cx="98" cy="104" rx="13" ry="7" /><circle cx="100" cy="17" r="11" /><path d="M100 12 v10 M170 50 l10 -8 M174 66 h13" /></>}
      {week === 2 && <><path d="M50 24 Q50 18 56 18 H144 Q150 18 150 24 V92 H50 Z M30 100 H170 L180 116 Q182 122 174 122 H26 Q18 122 20 116 Z M84 110 H116" /><path d="M66 72 L84 56 L100 64 L132 36 M120 36 H132 V48" /></>}
      {week === 3 && <><path d="M18 50 H92 V116 H18 Z M18 50 L55 84 L92 50" /><path d="M108 50 H182 V116 H108 Z M108 50 L145 84 L182 50" /><path d="M130 30 Q145 12 160 30 M153 30 h8 v-8" /><path d="M134 100 v-8 a11 11 0 0 1 22 0 v8 M130 100 h30 v12 h-30 z" /></>}
      {week === 4 && <><path d="M26 38 L150 24 Q158 24 160 32 L168 100 Q168 108 160 110 L38 124 Q30 124 28 116 L20 46 Q20 40 26 38 Z M21 58 L163 42 M23 72 L165 56 M42 104 L84 99" /><path d="M116 124 l12 14 L158 104" strokeWidth="5" /></>}
      {week === 5 && <><path d="M72 14 H128 Q136 14 136 22 V130 Q136 138 128 138 H72 Q64 138 64 130 V22 Q64 14 72 14 Z M92 126 h16" /><path d="M100 42 L124 86 H76 Z M100 58 V70 M100 78 v1" /><path d="M46 52 Q36 74 46 98 M32 42 Q18 74 32 108 M154 52 Q164 74 154 98 M168 42 Q182 74 168 108" /></>}
    </svg>
  );
}

/** Small colour pictures for the six stops of the week. 160 x 120. */
export function Stop({ id }) {
  return (
    <svg viewBox="0 0 160 120" aria-hidden="true">
      {id === "a" && <><path d="M36 48 H124 Q130 108 108 110 H52 Q30 108 36 48 Z" fill="#4100bc" /><ellipse cx="80" cy="48" rx="46" ry="11" fill="#2a0080" /><ellipse cx="80" cy="50" rx="36" ry="7" fill="#ffb600" />{[[52, 22], [80, 10], [108, 24]].map(([x, y]) => <g key={x}><circle cx={x} cy={y} r="11" fill="#ffb600" stroke="#a86a00" strokeWidth="3" /><path d={`M${x} ${y - 5} v10`} stroke="#a86a00" strokeWidth="3" /></g>)}<path d="M62 84 l12 12 l26 -28" stroke="#fff" strokeWidth="7" fill="none" strokeLinecap="round" strokeLinejoin="round" /></>}
      {id === "b" && <><rect x="40" y="6" width="74" height="104" rx="5" fill="#fff" stroke="#171321" strokeWidth="3" transform="rotate(-5 77 58)" /><g transform="rotate(-5 77 58)"><rect x="40" y="6" width="74" height="20" rx="4" fill="#0f766e" /><path d="M50 40 H104 M50 52 H94 M50 76 H104 M50 88 H84" stroke="#9a92a8" strokeWidth="5" strokeLinecap="round" /><path d="M48 64 H106" stroke="#ffb600" strokeWidth="12" /><path d="M50 64 H98" stroke="#171321" strokeWidth="4" strokeLinecap="round" /></g><circle cx="112" cy="70" r="21" fill="#dbeafe" fillOpacity=".7" stroke="#171321" strokeWidth="5" /><path d="M127 86 L143 104" stroke="#171321" strokeWidth="9" strokeLinecap="round" /></>}
      {id === "quiz" && <>{[[-12, "#ff9dbb"], [-3, "#7dd3c8"], [7, "#fff"]].map(([r, c]) => <rect key={r} x="46" y="12" width="70" height="94" rx="9" fill={c} stroke="#171321" strokeWidth="3" transform={`rotate(${r} 81 108)`} />)}<path d="M76 46 Q76 32 90 33 Q103 35 101 48 Q99 57 88 61 L87 70 M86 83 v1" stroke="#4100bc" strokeWidth="8" fill="none" strokeLinecap="round" /></>}
      {id === "game" && <><circle cx="80" cy="64" r="50" fill="#8a1245" /><circle cx="80" cy="64" r="43" fill="#ffe9b8" />{["#4100bc", "#14b8a6", "#5b1fd1", "#38bdf8", "#4100bc", "#fb923c", "#5b1fd1", "#ef4444"].map((c, i) => <path key={i} d="M80 64 L63.5 24.3 A43 43 0 0 1 96.5 24.3 Z" fill={c} stroke="#ffe9b8" strokeWidth="2" transform={`rotate(${i * 45} 80 64)`} />)}<circle cx="80" cy="64" r="12" fill="#ffb600" stroke="#fff3cf" strokeWidth="3" /><path d="M69 4 H91 L80 27 Z" fill="#ffb600" stroke="#171321" strokeWidth="3" strokeLinejoin="round" /></>}
      {id === "forum" && <><path d="M14 14 H90 Q98 14 98 22 V58 Q98 66 90 66 H44 L26 82 V66 H14 Q6 66 6 58 V22 Q6 14 14 14 Z" fill="#12b5a0" /><path d="M70 44 H146 Q154 44 154 52 V88 Q154 96 146 96 H138 V112 L120 96 H70 Q62 96 62 88 V52 Q62 44 70 44 Z" fill="#ff7a9f" stroke="#fff" strokeWidth="4" /><path d="M22 32 h54 M78 62 h58 M78 78 h38" stroke="#fff" strokeWidth="6" strokeLinecap="round" /></>}
      {id === "plan" && <><rect x="30" y="12" width="100" height="98" rx="8" fill="#4100bc" /><rect x="38" y="18" width="86" height="86" rx="3" fill="#fffefa" /><path d="M52 18 V104" stroke="#f7a8b4" strokeWidth="2" /><path d="M60 38 H112 M60 54 H100 M60 70 H112" stroke="#1c3a9e" strokeWidth="4" strokeLinecap="round" />{[26, 44, 62, 80, 98].map((y) => <rect key={y} x="23" y={y - 4} width="18" height="7" rx="3.5" fill="#b9b3c9" stroke="#4b4358" strokeWidth="2" />)}<path d="M82 92 L126 44 L138 55 L94 102 L79 106 Z" fill="#ffb600" stroke="#171321" strokeWidth="3" strokeLinejoin="round" /></>}
    </svg>
  );
}
