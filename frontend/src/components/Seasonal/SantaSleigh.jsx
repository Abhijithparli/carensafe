// Christmas: Santa in his flying sleigh (two reindeer, a sack of gifts) crosses the top of the page from left to
// right, drops a few presents with sparkles, greets the visitor and comes back about every 20 seconds.
// Decorative only: never catches clicks, sits above the header but above (never over) the login form, and is hidden
// for "reduce motion". Pure SVG + CSS keyframes (index.css, "Santa sleigh"), no extra packages.

const Reindeer = ({ x, lead = false }) => (
  <g transform={`translate(${x} 0)`}>
    {/* back legs, then front legs: gallop (alternating swing) */}
    <path className="santa-leg santa-leg-a" d="M8 58 l-6 16" stroke="#5b3a21" strokeWidth="3.2" strokeLinecap="round" />
    <path className="santa-leg santa-leg-b" d="M13 59 l-2 17" stroke="#6b4426" strokeWidth="3.2" strokeLinecap="round" />
    <path className="santa-leg santa-leg-b" d="M32 58 l5 16" stroke="#5b3a21" strokeWidth="3.2" strokeLinecap="round" />
    <path className="santa-leg santa-leg-a" d="M37 57 l8 14" stroke="#6b4426" strokeWidth="3.2" strokeLinecap="round" />
    {/* body, tail, neck, head */}
    <ellipse cx="22" cy="52" rx="19" ry="10" fill="#8a5a33" />
    <ellipse cx="22" cy="56" rx="13" ry="5" fill="#c79a6b" opacity="0.7" />
    <path d="M4 48 q-5 -3 -4 -8 q4 2 6 6 z" fill="#f3e4d0" />
    <path d="M34 48 q6 -10 10 -18 l7 4 q-3 9 -9 17 z" fill="#8a5a33" />
    <ellipse cx="51" cy="31" rx="9" ry="6.5" fill="#8a5a33" transform="rotate(-18 51 31)" />
    <ellipse cx="58" cy="34" rx="4.5" ry="3.5" fill="#a87447" />
    <circle cx="61.5" cy="33" r={lead ? 3.4 : 2.2} fill={lead ? "#e11d48" : "#3b2416"} className={lead ? "santa-nose" : undefined} />
    <circle cx="50" cy="28" r="1.4" fill="#1e1a3a" />
    <path d="M45 25 q-4 -3 -2 -7 q3 2 4 5 z" fill="#6b4426" />
    {/* antlers */}
    <path d="M47 22 q-4 -10 -1 -18 M46 13 q-5 -2 -7 -7 M47 8 q3 -4 7 -5" fill="none" stroke="#c9a227" strokeWidth="2" strokeLinecap="round" />
    <path d="M52 21 q2 -9 7 -14 M56 11 q4 0 7 -4" fill="none" stroke="#c9a227" strokeWidth="2" strokeLinecap="round" />
    {/* harness with a bell */}
    <path d="M10 45 q12 6 25 0" fill="none" stroke="#c8102e" strokeWidth="3" />
    <circle cx="22" cy="49" r="2.6" fill="#f5b301" stroke="#b8860b" strokeWidth="0.6" />
  </g>
);

const Gift = ({ x, y, w, color, ribbon }) => (
  <g>
    <rect x={x} y={y} width={w} height={w * 0.85} rx="1.5" fill={color} />
    <rect x={x + w / 2 - 1.5} y={y} width="3" height={w * 0.85} fill={ribbon} />
    <rect x={x} y={y + w * 0.32} width={w} height="3" fill={ribbon} />
    <path d={`M${x + w / 2} ${y} q-5 -6 -8 -1 q4 2 8 1 q5 -6 8 -1 q-4 2 -8 1`} fill={ribbon} />
  </g>
);

const SleighArt = () => (
  <svg viewBox="0 0 330 100" className="h-full w-full overflow-visible" aria-hidden="true">
    <defs>
      <linearGradient id="sleigh-body" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#e3263f" />
        <stop offset="1" stopColor="#9b0d22" />
      </linearGradient>
      <linearGradient id="sleigh-gold" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#f7d774" />
        <stop offset="1" stopColor="#c9a227" />
      </linearGradient>
      <radialGradient id="santa-glow">
        <stop offset="0" stopColor="#fff7d6" stopOpacity="0.9" />
        <stop offset="1" stopColor="#fff7d6" stopOpacity="0" />
      </radialGradient>
    </defs>

    {/* magic trail of sparkles behind the sleigh */}
    <g className="santa-trail">
      {[[4, 70, 2.6], [18, 60, 1.8], [30, 76, 2.2], [44, 66, 1.5], [10, 82, 1.4]].map(([cx, cy, r], i) => (
        <path
          key={i}
          d={`M${cx} ${cy - r * 2} L${cx + r * 0.6} ${cy - r * 0.6} L${cx + r * 2} ${cy} L${cx + r * 0.6} ${cy + r * 0.6} L${cx} ${cy + r * 2} L${cx - r * 0.6} ${cy + r * 0.6} L${cx - r * 2} ${cy} L${cx - r * 0.6} ${cy - r * 0.6} Z`}
          fill={i % 2 ? "#ffffff" : "#f5c542"}
          className="santa-sparkle"
          style={{ animationDelay: `${i * 0.18}s` }}
        />
      ))}
    </g>

    {/* reins from the sleigh to the reindeer */}
    <path d="M150 52 Q 190 40 228 47 M150 55 Q 210 48 272 46" fill="none" stroke="#7a1020" strokeWidth="1.6" />

    <Reindeer x={205} />
    <Reindeer x={252} lead />

    {/* gift sack behind Santa */}
    <ellipse cx="80" cy="60" rx="30" ry="12" fill="url(#santa-glow)" />
    <path d="M58 62 q-6 -26 14 -34 q20 -6 30 8 q8 14 2 26 z" fill="#7b2d26" />
    <path d="M66 34 q12 -8 26 0" fill="none" stroke="#5a1f1a" strokeWidth="2" />
    <Gift x={64} y={19} w={13} color="#16a34a" ribbon="#f5c542" />
    <Gift x={79} y={15} w={14} color="#d6008a" ribbon="#ffffff" />
    <Gift x={92} y={23} w={11} color="#2563eb" ribbon="#f5c542" />

    {/* Santa */}
    <g className="santa-body">
      <path d="M112 62 q-2 -22 10 -30 q12 -6 22 2 q8 8 6 28 z" fill="#d61f3a" />
      <rect x="112" y="48" width="38" height="5" fill="#1e1a3a" />
      <rect x="127" y="47" width="7" height="7" rx="1" fill="none" stroke="#f5c542" strokeWidth="1.6" />
      <circle cx="133" cy="22" r="10" fill="#f6c7a3" />
      <path d="M121 24 q12 22 24 0 q-2 12 -12 16 q-10 -4 -12 -16 z" fill="#ffffff" />
      <path d="M126 25 q7 4 14 0" fill="none" stroke="#f1e8ee" strokeWidth="2" />
      <circle cx="129" cy="19" r="1.3" fill="#1e1a3a" />
      <circle cx="137" cy="19" r="1.3" fill="#1e1a3a" />
      <circle cx="133" cy="23" r="1.8" fill="#e98c7a" />
      <path d="M121 15 q4 -16 22 -10 q10 4 12 16 q-6 -6 -10 -4 z" fill="#d61f3a" />
      <rect x="120" y="12" width="24" height="5" rx="2.5" fill="#ffffff" />
      <circle cx="155" cy="22" r="3.6" fill="#ffffff" />
      {/* waving arm */}
      <g className="santa-wave">
        <path d="M146 38 q10 -6 14 -18" fill="none" stroke="#d61f3a" strokeWidth="6" strokeLinecap="round" />
        <circle cx="160.5" cy="18.5" r="4" fill="#ffffff" />
      </g>
    </g>

    {/* sleigh body with gold trim and curled runner */}
    <path d="M56 56 L162 56 q14 0 16 -14 q8 2 6 14 q-4 22 -30 24 L74 80 q-18 0 -18 -24 z" fill="url(#sleigh-body)" />
    <path d="M60 62 L168 62" stroke="url(#sleigh-gold)" strokeWidth="2.4" />
    <path d="M70 72 q20 -6 40 0 q20 6 40 0" fill="none" stroke="#f5c542" strokeWidth="1.4" opacity="0.9" />
    <path d="M70 80 l-2 8 M150 80 l2 8" stroke="#c9a227" strokeWidth="2.4" />
    <path d="M48 88 L178 88 q14 0 16 -10 q1 -6 -5 -6" fill="none" stroke="url(#sleigh-gold)" strokeWidth="3.4" strokeLinecap="round" />
  </svg>
);

// Gifts that slip out of the sack: they fall a little and fade before reaching the page content
const FALLING_GIFTS = [
  { left: "left-[24%]", color: "#16a34a", ribbon: "#f5c542", delay: "santa-gift-1" },
  { left: "left-[30%]", color: "#d6008a", ribbon: "#ffffff", delay: "santa-gift-2" },
  { left: "left-[20%]", color: "#2563eb", ribbon: "#f5c542", delay: "santa-gift-3" },
];

const SantaSleigh = () => (
  <div aria-hidden="true" className="santa-layer pointer-events-none fixed inset-x-0 top-1 z-[110] h-24 overflow-hidden md:top-[92px] md:h-36">
    <div className="santa-flight absolute left-0 top-0 h-[50px] w-[165px] md:h-[86px] md:w-[284px]">
      <div className="santa-bob relative h-full w-full">
        <SleighArt />
        <p className="santa-greeting absolute left-full top-[22%] ml-1 whitespace-nowrap md:top-[46%] rounded-full border border-[#f5c542]/60 bg-white/95 px-2.5 py-0.5 text-[10px] font-bold text-[#c8102e] shadow-[0_6px_18px_rgba(200,16,46,0.25)] md:-top-4 md:px-3.5 md:py-1 md:text-[12.5px]">
          Ho Ho Ho! Merry Christmas from CareNSafe! 🎅🎁
        </p>
        {FALLING_GIFTS.map(({ left, color, ribbon, delay }) => (
          <svg key={delay} viewBox="0 0 16 16" className={`santa-gift absolute top-[42%] h-3 w-3 md:h-4 md:w-4 ${left} ${delay}`}>
            <rect x="1" y="3" width="14" height="12" rx="1.5" fill={color} />
            <rect x="7" y="3" width="2.4" height="12" fill={ribbon} />
            <rect x="1" y="7" width="14" height="2.4" fill={ribbon} />
            <path d="M8 3 q-4 -4 -6 0 q3 1 6 0 q4 -4 6 0 q-3 1 -6 0" fill={ribbon} />
          </svg>
        ))}
      </div>
    </div>
  </div>
);

export default SantaSleigh;
