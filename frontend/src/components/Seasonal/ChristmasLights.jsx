// A string of twinkling fairy lights under the announcement bar (decorative)
const COLORS = ["bg-[#e11d48]", "bg-[#f5b301]", "bg-[#16a34a]", "bg-[#d6008a]", "bg-[#38bdf8]"];
const BULBS = 36;

const ChristmasLights = ({ className = "" }) => (
  <div aria-hidden="true" className={`pointer-events-none relative h-4 overflow-hidden ${className}`}>
    <svg className="absolute inset-x-0 top-0 h-3 w-full" viewBox="0 0 100 6" preserveAspectRatio="none">
      <path
        d={`M0 1 ${Array.from({ length: BULBS }, (_, i) => `Q ${((i + 0.5) * 100) / BULBS} 5 ${((i + 1) * 100) / BULBS} 1`).join(" ")}`}
        fill="none"
        stroke="#3f3a52"
        strokeWidth="0.35"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
    <div className="absolute inset-x-0 top-[6px] flex justify-around">
      {Array.from({ length: BULBS }, (_, i) => (
        <span
          key={i}
          className={`xmas-bulb h-2.5 w-1.5 rounded-b-full rounded-t-sm ${COLORS[i % COLORS.length]} ${i % 2 ? "hidden md:block" : ""}`}
          style={{ animationDelay: `${(i % 6) * 0.35}s` }}
        />
      ))}
    </div>
  </div>
);

export default ChristmasLights;
