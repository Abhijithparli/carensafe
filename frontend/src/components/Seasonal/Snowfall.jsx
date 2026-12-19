// Gentle falling snow over the page (decorative): pure CSS, never catches clicks, off for "reduce motion".
// Fixed positions (not random) so every render is the same; phones get half the flakes.
const FLAKES = Array.from({ length: 26 }, (_, i) => ({
  left: (i * 37 + 11) % 100,
  size: 4 + ((i * 7) % 5),
  duration: 9 + ((i * 5) % 8),
  delay: -((i * 13) % 17),
  drift: ((i % 5) - 2) * 18,
  opacity: 0.55 + ((i * 3) % 4) * 0.1,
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
  </div>
);

export default Snowfall;
