// Gentle falling snow, golden and white stars and the odd sparkle over the page (decorative): pure CSS, never catches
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
