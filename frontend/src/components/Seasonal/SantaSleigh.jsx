// Christmas: Santa in his flying sleigh (two reindeer, a sack of gifts) crosses the top of the page from right to
// left, drops a few presents with sparkles, greets the visitor and comes back about every 20 seconds.
// Decorative only: never catches clicks, flies in its own band under the menu and above the login form, and is hidden
// for "reduce motion". Pure SVG + CSS keyframes (index.css, "Santa sleigh"), no extra packages.
// A licensed artwork can replace the drawing: see SANTA_IMAGE below.

import santaFigure from "../../assets/christmas/santa-figure.webp";

// Painted look: velvet shading, fluffy fur (SVG turbulence), metallic gold, warm lantern glow
const Defs = () => (
  <defs>
    <radialGradient id="ss-velvet" cx="35%" cy="30%" r="80%">
      <stop offset="0" stopColor="#f0344c" />
      <stop offset="0.55" stopColor="#c4122d" />
      <stop offset="1" stopColor="#7a0819" />
    </radialGradient>
    <linearGradient id="ss-lacquer" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#d81e36" />
      <stop offset="0.5" stopColor="#a50f24" />
      <stop offset="1" stopColor="#5e0613" />
    </linearGradient>
    <linearGradient id="ss-gold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#fff1b0" />
      <stop offset="0.35" stopColor="#e8bf4a" />
      <stop offset="0.7" stopColor="#b8862b" />
      <stop offset="1" stopColor="#f3d27a" />
    </linearGradient>
    <linearGradient id="ss-fur" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#ffffff" />
      <stop offset="1" stopColor="#e7dfe6" />
    </linearGradient>
    <radialGradient id="ss-skin" cx="45%" cy="40%" r="70%">
      <stop offset="0" stopColor="#fde1cc" />
      <stop offset="0.7" stopColor="#f2b896" />
      <stop offset="1" stopColor="#d98f6f" />
    </radialGradient>
    <linearGradient id="ss-deer" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#a87449" />
      <stop offset="1" stopColor="#5f3b21" />
    </linearGradient>
    <linearGradient id="ss-deer-back" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#8a5c38" />
      <stop offset="1" stopColor="#4a2d18" />
    </linearGradient>
    <linearGradient id="ss-antler" x1="0" y1="1" x2="0" y2="0">
      <stop offset="0" stopColor="#8b6b45" />
      <stop offset="1" stopColor="#efe1c4" />
    </linearGradient>
    <linearGradient id="ss-sack" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#c89a6a" />
      <stop offset="1" stopColor="#7a5236" />
    </linearGradient>
    <linearGradient id="ss-trail" x1="1" y1="0" x2="0" y2="0">
      <stop offset="0" stopColor="#fff4c2" stopOpacity="0.9" />
      <stop offset="1" stopColor="#fff4c2" stopOpacity="0" />
    </linearGradient>
    <radialGradient id="ss-aura">
      <stop offset="0" stopColor="#fff3c4" stopOpacity="0.55" />
      <stop offset="1" stopColor="#fff3c4" stopOpacity="0" />
    </radialGradient>
    <radialGradient id="ss-lamp">
      <stop offset="0" stopColor="#fffbe0" />
      <stop offset="0.4" stopColor="#ffd96a" stopOpacity="0.9" />
      <stop offset="1" stopColor="#ffb300" stopOpacity="0" />
    </radialGradient>
    <filter id="ss-fluff" x="-20%" y="-20%" width="140%" height="140%">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" />
      <feDisplacementMap in="SourceGraphic" scale="2.6" />
    </filter>
    <filter id="ss-burlap" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="1" seed="8" result="n" />
      <feColorMatrix in="n" type="saturate" values="0" result="g" />
      <feComposite in="g" in2="SourceGraphic" operator="in" result="t" />
      <feBlend in="SourceGraphic" in2="t" mode="multiply" />
    </filter>
    <filter id="ss-soft" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="1.6" />
    </filter>
    <filter id="ss-shadow" x="-10%" y="-10%" width="130%" height="140%">
      <feDropShadow dx="0" dy="3" stdDeviation="2.5" floodColor="#3b0a14" floodOpacity="0.35" />
    </filter>
  </defs>
);

// One reindeer in full gallop, facing right, dressed like a Christmas figurine: red saddle blanket with a green and
// gold border, red bridle, gold bells. `back`: the one further away (a shade darker, a little higher)
const Reindeer = ({ x, y = 0, back = false }) => {
  const coat = back ? "url(#ss-deer-back)" : "url(#ss-deer)";
  const far = back ? "#4a2d18" : "#5f3b21";
  return (
    <g transform={`translate(${x} ${y})`} filter="url(#ss-shadow)">
      {/* far legs */}
      <g className="santa-leg santa-leg-b"><path d="M20 70 q-5 10 -12 17" stroke={far} strokeWidth="4.2" fill="none" strokeLinecap="round" /><path d="M7 87 l-3 3" stroke="#1f140c" strokeWidth="5" strokeLinecap="round" /></g>
      <g className="santa-leg santa-leg-a"><path d="M60 68 q8 8 16 12" stroke={far} strokeWidth="4.2" fill="none" strokeLinecap="round" /><path d="M76 80 l4 1" stroke="#1f140c" strokeWidth="5" strokeLinecap="round" /></g>
      {/* body with soft 3D light from above */}
      <path d="M6 60 q2 -15 24 -17 q28 -3 38 5 q8 6 4 18 q-4 8 -22 8 l-28 0 q-18 0 -16 -14 z" fill={coat} />
      <ellipse cx="38" cy="50" rx="22" ry="5" fill="#ffffff" opacity="0.16" />
      <path d="M22 72 q16 6 34 0 q-6 -6 -18 -6 q-12 0 -16 6 z" fill="#e6c9a3" opacity="0.85" />
      <path d="M4 54 q-8 -4 -6 -12 q6 2 9 8 z" fill="#f7eedf" />
      {/* saddle blanket */}
      <path d="M22 45 q16 -4 30 0 l2 20 q-17 5 -34 0 z" fill="url(#ss-velvet)" />
      <path d="M20 65 q17 5 34 0" stroke="#15803d" strokeWidth="3" fill="none" />
      <path d="M20 66.5 q17 5 34 0" stroke="url(#ss-gold)" strokeWidth="1.2" fill="none" />
      <path d="M22 45 q16 -4 30 0" stroke="url(#ss-gold)" strokeWidth="1.6" fill="none" />
      <circle cx="37" cy="55" r="2.6" fill="url(#ss-gold)" />
      {/* near legs */}
      <g className="santa-leg santa-leg-a"><path d="M24 72 q-2 12 -10 20" stroke={coat} strokeWidth="5.4" fill="none" strokeLinecap="round" /><path d="M14 92 l-3 3" stroke="#1f140c" strokeWidth="6" strokeLinecap="round" /></g>
      <g className="santa-leg santa-leg-b"><path d="M62 70 q10 6 18 16" stroke={coat} strokeWidth="5.4" fill="none" strokeLinecap="round" /><path d="M80 86 l3 3" stroke="#1f140c" strokeWidth="6" strokeLinecap="round" /></g>
      {/* neck, chest, head */}
      <path d="M60 50 q4 -16 14 -26 l11 6 q-6 14 -12 26 z" fill={coat} />
      <path d="M66 56 q2 -12 9 -20 q3 10 -2 22 z" fill="#f2e6d1" filter="url(#ss-fluff)" />
      <path d="M76 24 q6 -9 17 -7 q9 2 13 9 q2 4 -2 6 l-15 2 q-11 0 -13 -10 z" fill={coat} />
      <ellipse cx="88" cy="20" rx="7" ry="2.4" fill="#ffffff" opacity="0.18" />
      <path d="M100 26 q5 2 5 6 q-3 3 -8 1 z" fill="#2d1b10" />
      <circle cx="88" cy="22.5" r="1.9" fill="#120c08" />
      <circle cx="88.6" cy="21.8" r="0.6" fill="#ffffff" />
      <path d="M80 19 q-7 -6 -5 -12 q6 3 8 10 z" fill={coat} />
      {/* bridle */}
      <path d="M84 20 q4 10 16 8 M86 30 l-8 -8" stroke="#b91c1c" strokeWidth="2" fill="none" />
      <circle cx="86" cy="29" r="1.2" fill="url(#ss-gold)" />
      {/* antlers */}
      <g fill="none" stroke="url(#ss-antler)" strokeLinecap="round">
        <path d="M82 16 q-4 -12 2 -22" strokeWidth="2.6" />
        <path d="M81 6 q-7 -2 -10 -9 M83 -2 q4 -4 9 -5 M80 0 q-5 -5 -5 -10" strokeWidth="1.7" />
        <path d="M88 16 q4 -11 12 -16" strokeWidth="2.6" />
        <path d="M95 4 q6 0 9 -5 M98 1 q1 -6 5 -9" strokeWidth="1.7" />
      </g>
      {/* collar with bells */}
      <path d="M60 50 q8 8 18 2" fill="none" stroke="#b91c1c" strokeWidth="4" />
      <path d="M60 50 q8 8 18 2" fill="none" stroke="url(#ss-gold)" strokeWidth="1" />
      <circle cx="65" cy="56" r="2.8" fill="url(#ss-gold)" />
      <circle cx="72" cy="56.5" r="2.8" fill="url(#ss-gold)" />
    </g>
  );
};

const Gift = ({ x, y, w, h = w * 0.85, color, ribbon }) => (
  <g filter="url(#ss-shadow)">
    <rect x={x} y={y} width={w} height={h} rx="2" fill={color} />
    <rect x={x + 1.5} y={y + 1.5} width={w * 0.45} height={h * 0.3} rx="1.5" fill="#ffffff" opacity="0.22" />
    <rect x={x + w / 2 - 1.7} y={y} width="3.4" height={h} fill={ribbon} />
    <rect x={x} y={y + h * 0.38} width={w} height="3.2" fill={ribbon} />
    <path d={`M${x + w / 2} ${y} q-7 -8 -11 -1 q5 3 11 1 q7 -8 11 -1 q-5 3 -11 1`} fill={ribbon} />
  </g>
);

const Sparkle = ({ cx, cy, r, gold, i }) => (
  <path
    d={`M${cx} ${cy - r * 2} L${cx + r * 0.5} ${cy - r * 0.5} L${cx + r * 2} ${cy} L${cx + r * 0.5} ${cy + r * 0.5} L${cx} ${cy + r * 2} L${cx - r * 0.5} ${cy + r * 0.5} L${cx - r * 2} ${cy} L${cx - r * 0.5} ${cy - r * 0.5} Z`}
    fill={gold ? "#ffd86b" : "#ffffff"}
    className="santa-sparkle"
    style={{ animationDelay: `${i * 0.17}s` }}
  />
);

// Little coloured lights along the sleigh's rim
const RIM_LIGHTS = ["#ef4444", "#facc15", "#22c55e", "#38bdf8", "#f472b6", "#facc15", "#ef4444", "#22c55e", "#38bdf8", "#f472b6", "#facc15"];

const SleighArt = () => (
  <svg viewBox="-10 -26 430 150" className="h-full w-full overflow-visible" aria-hidden="true">
    <Defs />

    {/* warm aura and a trail of magic dust behind the sleigh */}
    <ellipse cx="140" cy="66" rx="150" ry="56" fill="url(#ss-aura)" />
    <path d="M-10 94 q40 -14 70 -8" stroke="url(#ss-trail)" strokeWidth="7" fill="none" strokeLinecap="round" filter="url(#ss-soft)" />
    <g className="santa-trail">
      {[[0, 86, 2.8, 1], [14, 74, 1.9, 0], [26, 96, 2.3, 1], [40, 82, 1.5, 0], [8, 104, 1.6, 1], [52, 92, 1.3, 0]].map(([cx, cy, r, gold], i) => (
        <Sparkle key={i} cx={cx} cy={cy} r={r} gold={gold} i={i} />
      ))}
    </g>

    {/* gold chain reins */}
    <path d="M198 46 Q 250 38 300 50 M198 50 Q 280 46 376 44" fill="none" stroke="url(#ss-gold)" strokeWidth="1.8" strokeDasharray="2.4 1.6" />

    <Reindeer x={322} y={-8} back />
    <Reindeer x={242} y={6} />

    {/* a pile of gifts in a green sack behind Santa */}
    <g filter="url(#ss-shadow)">
      <path d="M40 74 q-10 -34 12 -46 q22 -10 40 4 q16 16 8 42 z" fill="#166534" />
      <path d="M48 40 q10 -10 26 -8" stroke="#22c55e" strokeWidth="3" fill="none" opacity="0.6" />
    </g>
    <Gift x={44} y={6} w={20} color="#dc2626" ribbon="url(#ss-gold)" />
    <Gift x={64} y={-4} w={20} h={22} color="#7c3aed" ribbon="#ffffff" />
    <Gift x={84} y={10} w={16} color="#0ea5e9" ribbon="url(#ss-gold)" />
    <Gift x={58} y={-20} w={14} color="#facc15" ribbon="#dc2626" />
    <Gift x={78} y={-14} w={12} color="#16a34a" ribbon="#ffffff" />

    {/* Santa: a 3D-rendered figure (transparent WebP), sitting behind the sleigh's front so the sleigh hides his legs.
        The file faces right like the rest of this drawing; the whole sleigh is mirrored when it flies left. */}
    <image href={santaFigure} x="98" y="-30" width="108" height="109" preserveAspectRatio="xMidYMax meet" filter="url(#ss-shadow)" />

    {/* ornate sleigh: glossy red lacquer, high scrolled back, gold filigree, rim lights, curled gold runner */}
    <g filter="url(#ss-shadow)">
      <path d="M34 72 q-14 -16 -8 -36 q6 -14 18 -8 q8 6 2 14 q-6 6 -10 0" fill="none" stroke="url(#ss-gold)" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M32 72 L198 72 q22 -2 24 -26 q14 6 9 26 q-6 32 -44 34 L64 106 q-32 0 -32 -34 z" fill="url(#ss-lacquer)" />
      <path d="M40 78 q60 6 160 -4" stroke="#ffffff" strokeWidth="3" opacity="0.18" fill="none" strokeLinecap="round" />
      <path d="M38 76 L214 76" stroke="url(#ss-gold)" strokeWidth="2.8" />
      {/* gold filigree */}
      <g fill="none" stroke="url(#ss-gold)" strokeWidth="1.8" strokeLinecap="round">
        <path d="M60 98 q0 -12 12 -12 q8 0 8 7 q0 5 -5 5" />
        <path d="M100 98 q-2 -14 14 -12 q12 2 14 0 q2 10 -8 10" />
        <path d="M150 98 q0 -12 12 -12 q8 0 8 7 q0 5 -5 5" />
        <path d="M188 94 q4 -10 14 -10" />
      </g>
      {/* rim lights */}
      {RIM_LIGHTS.map((color, i) => (
        <circle
          key={i}
          cx={46 + i * 16}
          cy={72}
          r="2.6"
          fill={color}
          className="xmas-bulb"
          style={{ color, animationDelay: `${(i % 4) * 0.4}s` }}
        />
      ))}
      <path d="M68 106 l-3 10 M182 106 l3 10" stroke="url(#ss-gold)" strokeWidth="3.2" />
      <path d="M36 116 L230 116 q20 0 22 -16 q1 -10 -8 -10 q-7 0 -6 7" fill="none" stroke="url(#ss-gold)" strokeWidth="4.4" strokeLinecap="round" />
      <path d="M40 114 L226 114" stroke="#fff6cf" strokeWidth="0.9" opacity="0.75" />
    </g>
    {/* lantern */}
    <g>
      <circle cx="228" cy="52" r="17" fill="url(#ss-lamp)" className="santa-lamp" />
      <path d="M228 33 l0 6" stroke="url(#ss-gold)" strokeWidth="1.6" />
      <rect x="222" y="39" width="12" height="17" rx="2" fill="#ffe9a3" fillOpacity="0.9" stroke="url(#ss-gold)" strokeWidth="1.8" />
      <path d="M220 39 l16 0 l-3 -4 l-10 0 z" fill="url(#ss-gold)" />
    </g>
  </svg>
);

// Real artwork: Santa, sleigh and reindeer as one transparent WebP (reindeer in front, flying LEFT), with the lead
// reindeer's four legs cut out as separate images that swing in a gallop. If the body image is missing, the drawing
// below is used instead. Only use artwork you have the rights to.
const IMAGES = import.meta.glob("../../assets/christmas/{santa-sleigh-body,santa-leg-*}.webp", { eager: true, query: "?url", import: "default" });
const SANTA_IMAGE = IMAGES["../../assets/christmas/santa-sleigh-body.webp"];

// The lead reindeer's legs (percent of the body image; originX: the hip, where the leg swings from)
const LEGS = [
  { id: "a", left: 4.38, top: 69.05, width: 12.34, height: 30.42, originX: 72.2, swing: "santa-leg-swing" },
  { id: "b", left: 17.97, top: 70.11, width: 6.56, height: 29.89, originX: 47.6, swing: "santa-leg-swing santa-leg-swing-alt" },
  { id: "c", left: 27.34, top: 74.87, width: 6.72, height: 23.54, originX: 30.2, swing: "santa-leg-swing santa-leg-swing-alt" },
  { id: "d", left: 35.16, top: 71.16, width: 9.84, height: 24.34, originX: 31.7, swing: "santa-leg-swing" },
].map((leg) => ({ ...leg, src: IMAGES[`../../assets/christmas/santa-leg-${leg.id}.webp`] })).filter((leg) => leg.src);

// Gifts that slip out of the sack: they fall a little and fade inside Santa's sky band, never onto the page content
const FALLING_GIFTS = [
  { left: "left-[70%]", color: "#16a34a", ribbon: "#f5c542", delay: "santa-gift-1" },
  { left: "left-[64%]", color: "#d6008a", ribbon: "#ffffff", delay: "santa-gift-2" },
  { left: "left-[74%]", color: "#2563eb", ribbon: "#f5c542", delay: "santa-gift-3" },
];

// Snow kicked up by the hooves (positions match the reindeer's feet in santa-sleigh.webp, which flies left)
const HOOF_PUFFS = [
  { left: "left-[4%]", delay: "santa-puff-1" },
  { left: "left-[20%]", delay: "santa-puff-2" },
  { left: "left-[38%]", delay: "santa-puff-3" },
  { left: "left-[46%]", delay: "santa-puff-4" },
];

/**
 * Santa's sky band at the top of the login / signup page (the page leaves room for it, see SANTA_BAND_SPACE), so he
 * never covers the menu or the form. He flies right to left across it about every 20 seconds.
 */
export const SANTA_BAND_SPACE = "pt-[76px] md:pt-[150px]";

const SantaSleigh = () => (
  <div aria-hidden="true" className="santa-layer pointer-events-none absolute inset-x-0 top-0 z-[5] h-[70px] overflow-hidden md:h-[136px]">
    <div
      className={`santa-flight absolute left-0 top-1 ${
        SANTA_IMAGE ? "h-[60px] w-[102px] md:top-1 md:h-[120px] md:w-[204px]" : "h-[52px] w-[160px] md:top-4 md:h-[100px] md:w-[310px]"
      }`}
    >
      <div className={`relative h-full w-full ${SANTA_IMAGE ? "" : "santa-bob"}`}>
        {SANTA_IMAGE ? (
          // Galloping: a quick rise and lean on every stride, with snow kicked up behind the hooves
          <div className="santa-gallop relative h-full w-full">
            <div className="relative h-full w-full drop-shadow-[0_10px_14px_rgba(59,10,20,0.3)]">
              <img src={SANTA_IMAGE} alt="" width={640} height={378} decoding="async" className="h-full w-full object-contain" />
              {LEGS.map(({ id, src, left, top, width, height, originX, swing }) => (
                <img
                  key={id}
                  src={src}
                  alt=""
                  decoding="async"
                  className={`absolute max-w-none ${swing}`}
                  style={{ left: `${left}%`, top: `${top}%`, width: `${width}%`, height: `${height}%`, transformOrigin: `${originX}% 0%` }}
                />
              ))}
            </div>
            {HOOF_PUFFS.map(({ left, delay }) => (
              <span key={left} className={`santa-puff absolute bottom-[2%] h-2 w-3 rounded-full bg-white md:h-3 md:w-5 ${left} ${delay}`} />
            ))}
          </div>
        ) : (
          // The drawing faces right: mirrored so the reindeer lead the way to the left
          <div className="h-full w-full -scale-x-100">
            <SleighArt />
          </div>
        )}
        <p className="santa-greeting absolute right-full top-[22%] mr-1 whitespace-nowrap rounded-full border border-[#f5c542]/60 bg-white/95 px-2.5 py-0.5 text-[10px] font-bold text-[#c8102e] shadow-[0_6px_18px_rgba(200,16,46,0.25)] md:top-[40%] md:px-3.5 md:py-1 md:text-[12.5px]">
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
