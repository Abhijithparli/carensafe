import { ArrowRight } from "lucide-react";
import ContentLink from "../common/ContentLink";
import FadeIn from "../common/FadeIn";
import SectionHead from "../common/SectionHead";
import { useContent } from "../../hooks/common/useContent";
import { HOME } from "../../content/home";
import { BTN_LG, BTN_PLUM, CONTAINER } from "../../constants/customerTheme";

// Wide screens: the heading is the first tile, the photos fit around it (the first one is tall). `focus` keeps the person in the crop
const TILES = [
  { place: "lg:col-start-2 lg:row-start-1 lg:row-span-2", focus: "object-[52%_30%]" },
  { place: "lg:col-start-3 lg:row-start-1", focus: "object-[62%_50%]" },
  { place: "lg:col-start-1 lg:row-start-2", focus: "object-[40%_50%]" },
  { place: "lg:col-start-3 lg:row-start-2", focus: "object-[50%_40%]" },
];

// Rounds the inside corners where the caption meets the photo
const CORNER = "absolute h-[22px] w-[22px] bg-[radial-gradient(circle_at_100%_0,transparent_21.5px,var(--color-cream)_22px)]";

const MomentTile = ({ title, text, image, imageDescription, focus = "object-center" }) => (
  <figure className="group relative h-full min-h-[19rem] sm:min-h-[21rem]">
    {/* Only the photo is clipped: the round corner would cut into the caption. The tint keeps white photos off the page colour */}
    <div className="absolute inset-0 overflow-hidden rounded-[22px] bg-iris-100">
      <img
        src={image}
        alt={imageDescription}
        loading="lazy"
        className={`h-full w-full object-cover transition-transform duration-1000 ease-glide group-hover:scale-105 ${focus}`}
      />
      <span aria-hidden="true" className="absolute inset-0 bg-iris-200/35 mix-blend-multiply" />
    </div>
    <figcaption className="absolute -bottom-px -left-px max-w-[88%] rounded-tr-[22px] bg-cream pr-5 pt-4">
      <span aria-hidden="true" className={`${CORNER} -top-[22px] left-0`} />
      <span aria-hidden="true" className={`${CORNER} -right-[22px] bottom-0`} />
      <span className="block font-display text-2xl leading-none text-ink">{title}</span>
      <span className="mt-2 block text-balance text-[0.9375rem] leading-snug text-ink-soft">{text}</span>
    </figcaption>
  </figure>
);

const RealLifeSection = () => {
  const { visible, eyebrow, title, accent, text, items, closing, closingAccent, closingText, button } = useContent(HOME, "moments");
  if (!visible) return null;
  return (
    <section id="real-life" aria-labelledby="real-life-title" className="relative bg-cream py-16 lg:py-24">
      <div className={CONTAINER}>
        <div className="grid gap-x-5 gap-y-7 sm:grid-cols-2 lg:grid-cols-[minmax(0,5fr)_minmax(0,4fr)_minmax(0,3.5fr)] lg:grid-rows-[minmax(22rem,auto)_minmax(22rem,auto)]">
          <div className="mb-3 self-center sm:col-span-2 lg:col-span-1 lg:mb-0 lg:pr-8">
            <SectionHead id="real-life-title" number="07" eyebrow={eyebrow} title={title} accent={accent} lead={text} stacked />
          </div>
          {items.map((item, index) => (
            <FadeIn key={index} delay={(index % 4) * 0.08} className={TILES[index]?.place}>
              <MomentTile {...item} focus={TILES[index]?.focus} />
            </FadeIn>
          ))}
        </div>

        <FadeIn className="mt-10 lg:mt-12">
          <div className="flex flex-col gap-6 rounded-[22px] bg-brand-gradient-soft p-7 sm:p-9 md:flex-row md:items-center md:justify-between md:gap-10 lg:px-12">
            <div>
              <p className="font-display text-[clamp(1.75rem,3.4vw,2.5rem)] leading-[1.1] text-ink">
                {closing} <span className="text-gradient pb-1">{closingAccent}</span>
              </p>
              <p className="mt-3 text-[1.0625rem] leading-relaxed text-ink-soft">{closingText}</p>
            </div>
            <ContentLink to={button.link} className={`${BTN_PLUM} ${BTN_LG} shrink-0 self-start md:self-auto`}>
              {button.label}
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </ContentLink>
          </div>
        </FadeIn>
      </div>
    </section>
  );
};

export default RealLifeSection;
