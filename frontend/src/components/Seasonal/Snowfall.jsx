// Gentle falling snow, golden and white stars, glossy baubles and the odd sparkle over the page (decorative): pure CSS, never catches
// clicks, off for "reduce motion".
// Fixed positions (not random) so every render is the same; phones get half the flakes.
const FLAKES = Array.from({ length: 26 }, (_, i) => ({
  left: (i * 37 + 11) % 100,
  size: 4 + ((i * 7) % 5),
  duration: 9 + ((i * 5) % 8),
  delay: -((i * 13) % 17),
  drift: ((i % 5) - 2) * 18,
  opacity: 0.55 + ((i * 3) % 4) * 0.1,
}));

// Fewer stars than flakes, so they stay special; phones get half
const STARS = Array.from({ length: 10 }, (_, i) => ({
  left: (i * 29 + 5) % 100,
  size: 7 + ((i * 3) % 6),
  duration: 11 + ((i * 7) % 9),
  twinkle: 1.4 + (i % 4) * 0.4,
  delay: -((i * 11) % 19),
  drift: ((i % 3) - 1) * 24,
  gold: i % 3 !== 1,
}));

// Short pops of light here and there, each at its own moment
const SPARKLES = Array.from({ length: 7 }, (_, i) => ({
  left: (i * 41 + 17) % 96,
  top: (i * 23 + 9) % 80,
  size: 3 + (i % 3),
  delay: -((i * 2.3) % 7),
}));

// Glossy Christmas baubles drifting down slowly (phones get 3 of the 7)
const BAUBLE_COLORS = {
  red: ["#ff8a8a", "#dc2626", "#7f1d1d"],
  gold: ["#fff3b0", "#eab308", "#854d0e"],
  green: ["#86efac", "#16a34a", "#14532d"],
  pink: ["#ffc2e6", "#d6008a", "#7a004f"],
  silver: ["#ffffff", "#cbd5e1", "#64748b"],
};
const BAUBLES = ["red", "gold", "green", "pink", "silver", "red", "gold"].map((color, i) => ({
  color,
  left: (i * 43 + 7) % 96,
  size: 16 + ((i * 5) % 11),
  duration: 17 + ((i * 7) % 10),
  delay: -((i * 9.5) % 26),
  drift: ((i % 3) - 1) * 30,
}));

const Bauble = ({ color }) => {
  const [light, mid, dark] = BAUBLE_COLORS[color];
  const id = `bauble-${color}`;
  return (
    <svg viewBox="0 0 24 30" className="h-full w-full">
      <defs>
        <radialGradient id={id} cx="35%" cy="35%" r="70%">
          <stop offset="0" stopColor={light} />
          <stop offset="0.5" stopColor={mid} />
          <stop offset="1" stopColor={dark} />
        </radialGradient>
      </defs>
      <path d="M12 0.8 a2 2 0 1 1 -0.01 0" fill="none" stroke="#c9a227" strokeWidth="1" />
      <rect x="8.5" y="3.4" width="7" height="3.6" rx="1" fill="#d4af37" />
      <rect x="8.5" y="3.4" width="7" height="1.2" rx="0.6" fill="#fff1b0" opacity="0.8" />
      <circle cx="12" cy="18" r="11" fill={`url(#${id})`} />
      <path d="M2 17 q10 5 20 0" fill="none" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="1.2" />
      <ellipse cx="8" cy="13" rx="3.2" ry="2" fill="#ffffff" opacity="0.75" transform="rotate(-30 8 13)" />
      <circle cx="15.5" cy="23.5" r="1" fill="#ffffff" opacity="0.4" />
    </svg>
  );
};

const Snowfall = () => (
  <div aria-hidden="true" className="snowfall pointer-events-none fixed inset-0 z-[90] overflow-hidden">
    {FLAKES.map(({ left, size, duration, delay, drift, opacity }, i) => (
      <span
        key={i}
        className={`snowflake ${i % 2 ? "hidden sm:block" : ""}`}
        style={{
          left: `${left}%`,
          width: size,
          height: size,
          opacity,
          animationDuration: `${duration}s`,
          animationDelay: `${delay}s`,
          "--drift": `${drift}px`,
        }}
      />
    ))}
    {STARS.map(({ left, size, duration, twinkle, delay, drift, gold }, i) => (
      <span
        key={`star-${i}`}
        className={`xmas-star ${gold ? "xmas-star-gold" : "xmas-star-white"} ${i % 2 ? "hidden sm:block" : ""}`}
        style={{
          left: `${left}%`,
          width: size,
          height: size,
          animationDuration: `${duration}s, ${twinkle}s`,
          animationDelay: `${delay}s, ${delay / 3}s`,
          "--drift": `${drift}px`,
        }}
      />
    ))}
    {BAUBLES.map(({ color, left, size, duration, delay, drift }, i) => (
      <span
        key={`bauble-${i}`}
        className={`xmas-bauble ${i % 2 || i === 6 ? "hidden sm:block" : ""}`}
        style={{ left: `${left}%`, width: size, height: size * 1.25, animationDuration: `${duration}s`, animationDelay: `${delay}s`, "--drift": `${drift}px` }}
      >
        <Bauble color={color} />
      </span>
    ))}
    {SPARKLES.map(({ left, top, size, delay }, i) => (
      <span
        key={`sparkle-${i}`}
        className={`xmas-sparkle ${i % 2 ? "hidden sm:block" : ""}`}
        style={{ left: `${left}%`, top: `${top}%`, width: size, height: size, animationDelay: `${delay}s` }}
      />
    ))}
  </div>
);

export default Snowfall;
