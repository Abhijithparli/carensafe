import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import SectionHead from "../common/SectionHead";
import { useScrollStep } from "../../hooks/common/useScrollStep";
import { FRONTEND_ROUTES } from "../../constants/frontendRoutes";
import { BTN_GRADIENT, BTN_LG, CONTAINER, FOCUS_RING } from "../../constants/customerTheme";

const MOMENTS = [
  { title: "Move", text: "Stay comfortable through every movement.", image: "/brand/life-move.webp", alt: "A woman running through a park in early morning light" },
  { title: "Work", text: "Confidence through long, busy days.", image: "/brand/life-work.webp", alt: "A woman working at her desk beside a window in the late afternoon" },
  { title: "Travel", text: "Protection that travels with you.", image: "/brand/life-travel.webp", alt: "A woman travelling by train, looking out of the window" },
  { title: "Rest", text: "Comfort when it's time to slow down.", image: "/brand/life-rest.webp", alt: "A woman resting on a sofa in warm evening lamplight" },
];

// Wide screens: four photo panels; scrolling (or a click) opens them one after another
const MomentPanels = () => {
  const { ref, step, goTo } = useScrollStep(MOMENTS.length);
  return (
    <div ref={ref} className="relative mt-16 hidden h-[300vh] lg:block">
      <div className="sticky top-0 flex h-screen items-center pt-16">
        <div className="mx-auto w-full max-w-[1600px] px-6 xl:px-10">
          <div className="flex h-[74vh] max-h-[760px] gap-3">
            {MOMENTS.map(({ title, text, image, alt }, index) => {
              const isOpen = index === step;
              return (
                <button
                  key={title}
                  type="button"
                  onClick={() => goTo(index)}
                  aria-label={`${title} - ${text}`}
                  aria-pressed={isOpen}
                  className={`group relative h-full min-w-0 basis-0 overflow-hidden rounded-[26px] text-left transition-[flex-grow] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${FOCUS_RING} ${
                    isOpen ? "grow-[3.6]" : "grow"
                  }`}
                >
                  <img src={image} alt={alt} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
                  <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-plum-900/75 via-plum-900/20 to-transparent" />
                  <span
                    aria-hidden="true"
                    className={`absolute inset-0 bg-plum-900 transition-opacity duration-500 ${isOpen ? "opacity-0" : "opacity-45 group-hover:opacity-30"}`}
                  />
                  <span className="absolute inset-x-0 bottom-0 p-6 xl:p-8">
                    {isOpen ? (
                      <span className="animate-fade-in block">
                        <span className="eyebrow text-blush">{title}</span>
                        <span className="mt-3 block max-w-[20ch] font-display text-[clamp(1.6rem,2.5vw,2.5rem)] leading-[1.1] text-white">{text}</span>
                      </span>
                    ) : (
                      <span className="inline-block rotate-180 text-[0.6875rem] font-bold uppercase tracking-[0.22em] text-white/85 [writing-mode:vertical-rl]">
                        {title}
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
          <div aria-hidden="true" className="mt-5 flex items-center gap-6">
            {MOMENTS.map(({ title }, index) => (
              <span key={title} className="flex flex-1 flex-col gap-2 py-1 text-center">
                <span className={`h-px w-full transition-colors duration-500 ${index === step ? "bg-brand-500" : "bg-[#e0d0dc]"}`} />
                <span
                  className={`text-[0.625rem] font-bold uppercase tracking-[0.2em] transition-colors duration-500 ${index === step ? "text-ink" : "text-ink-faint"}`}
                >
                  {title}
                </span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const RealLifeSection = () => (
  <section id="real-life" aria-labelledby="real-life-title" className="relative bg-cream py-16 sm:py-20 lg:py-24">
    <div className={CONTAINER}>
      <SectionHead
        id="real-life-title"
        number="07"
        eyebrow="Made for real life"
        title={
          <>
            Her period is part of life. <span className="text-gradient">It shouldn’t stop her life.</span>
          </>
        }
        lead="From busy mornings to long days, movement and rest - Care N Safe is designed to help her move through her day with comfort and confidence."
      />
    </div>
    <MomentPanels />

    <div className={`${CONTAINER} lg:hidden`}>
      <div className="mx-auto mt-12 max-w-xl space-y-12 sm:mt-14">
        {MOMENTS.map(({ title, text, image, alt }) => (
          <figure key={title}>
            <img src={image} alt={alt} loading="lazy" className="aspect-[4/5] w-full rounded-[22px] object-cover" />
            <figcaption>
              <span className="mt-5 flex items-center gap-4">
                <span className="eyebrow shrink-0 text-brand-500">{title}</span>
                <span aria-hidden="true" className="h-px flex-1 bg-line" />
              </span>
              <span className="mt-3 block font-display text-[1.5rem] leading-[1.15] text-ink">{text}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </div>

    <div className={`${CONTAINER} mt-20 text-center lg:mt-24`}>
      <p className="font-display text-[clamp(2rem,6vw,3.75rem)] leading-[1.06] text-ink">
        Keep moving.
        <br />
        Keep living.
        <br />
        <span className="text-gradient">Keep being you.</span>
      </p>
      <p className="mx-auto mt-6 max-w-lg text-[0.9375rem] leading-relaxed text-ink-soft sm:text-base">
        Care N Safe is here to support her comfort and confidence through every day.
      </p>
      <Link to={FRONTEND_ROUTES.SHOP} className={`${BTN_GRADIENT} ${BTN_LG} mt-8`}>
        Shop Care N Safe
        <ArrowRight aria-hidden="true" className="h-4 w-4" />
      </Link>
    </div>
  </section>
);

export default RealLifeSection;
