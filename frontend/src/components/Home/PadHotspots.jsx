import { useState } from "react";
import { Layers } from "lucide-react";
import HomeSectionLink from "../common/HomeSectionLink";
import { FOCUS_RING } from "../../constants/customerTheme";

const HOTSPOTS = [
  { title: "Soft Cotton Top-Sheet", text: "The perforated surface that touches skin and moves fluid away.", position: "left-[50%] top-[14%]" },
  { title: "Embossed Leak-Guard Channels", text: "Guide fluid along the pad instead of to its edges.", position: "left-[30%] top-[40%]" },
  { title: "High-Absorbency SAP Anion Core", text: "Locks liquid away and holds the surface dry.", position: "left-[50%] top-[56%]" },
  { title: "Ergonomic 3D Side Wings", text: "Fold around the underwear to keep the pad in place.", position: "left-[15%] top-[48%]" },
];

// Pad photo with numbered points; a point shows what that part does
const PadHotspots = () => {
  const [active, setActive] = useState(null);
  return (
    <div className="relative mx-auto w-full max-w-md">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-x-12 -inset-y-8 rounded-[999px] bg-[radial-gradient(52%_46%_at_62%_28%,rgba(249,216,233,0.85),transparent_72%),radial-gradient(48%_44%_at_28%_78%,rgba(231,222,247,0.8),transparent_72%)]"
      />
      <div className="relative mx-auto aspect-[3/4] w-full max-w-[420px] overflow-hidden rounded-2xl bg-[radial-gradient(120%_90%_at_30%_15%,#fdeef5_0%,#f8dbe9_45%,#efe6f6_100%)]">
        <img
          src="/brand/pad-3d-hero.webp"
          alt="Care N Safe sanitary pad - top-down studio view showing quilted core, embossed channels, and soft wings"
          loading="lazy"
          className="h-full w-full object-contain"
        />
        {HOTSPOTS.map(({ title, position }, index) => (
          <button
            key={title}
            type="button"
            onClick={() => setActive(active === index ? null : index)}
            aria-pressed={active === index}
            aria-label={`Feature ${index + 1}: ${title}`}
            className={`group absolute flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full ${position} ${FOCUS_RING}`}
          >
            <span
              className={`flex h-6 w-6 items-center justify-center rounded-full bg-brand-500 text-[11px] font-extrabold leading-none text-white shadow-lg ring-2 ring-white/70 transition-transform group-hover:scale-125 ${
                active === index ? "scale-125" : ""
              }`}
            >
              {index + 1}
            </span>
          </button>
        ))}
        <div aria-live="polite">
          {active !== null && (
            <div className="absolute inset-x-4 bottom-4 rounded-2xl bg-white/92 px-4 py-3 shadow-card backdrop-blur-sm">
              <p className="text-sm font-bold text-ink">{HOTSPOTS[active].title}</p>
              <p className="mt-0.5 text-[0.8125rem] leading-snug text-ink-soft">{HOTSPOTS[active].text}</p>
            </div>
          )}
        </div>
      </div>
      <div className="relative mt-4 flex justify-center">
        <HomeSectionLink
          section="layers"
          className={`inline-flex min-h-11 items-center gap-2 rounded-btn border border-plum-900/15 bg-white/95 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-plum-900 shadow-sm transition-colors hover:bg-white ${FOCUS_RING}`}
        >
          <Layers aria-hidden="true" className="h-4 w-4" />
          See the 9 layers
        </HomeSectionLink>
      </div>
      <p className="relative mt-3 text-center text-xs text-ink-soft">Tap a number to read about that part of the pad</p>
    </div>
  );
};

export default PadHotspots;
