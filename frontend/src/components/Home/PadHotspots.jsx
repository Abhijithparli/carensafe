import { FOCUS_RING } from "../../constants/customerTheme";

const PLACES = ["left-[50%] top-[13%]", "left-[50%] top-[38%]", "left-[42%] top-[64%]", "left-[19%] top-[41%]", "left-[81%] top-[41%]", "left-[58%] top-[84%]"];

// Picture of the pad with numbered points; the text of each point is in the list beside it (WhySection)
const PadHotspots = ({ image, imageDescription, spots, chosen, onChoose }) => (
  <div className="flex h-full items-center justify-center overflow-hidden rounded-[22px] bg-brand-gradient-soft px-6 py-8 shadow-[0_34px_68px_-34px_rgba(42,22,87,0.42)]">
    <div className="relative aspect-[3/4] w-full max-w-[17rem] sm:max-w-[22rem]">
      <img src={image} alt={imageDescription} loading="lazy" className="h-full w-full object-contain drop-shadow-[0_24px_30px_rgba(42,22,87,0.22)]" />
      {spots.slice(0, PLACES.length).map(({ title }, index) => (
        <button
          key={index}
          type="button"
          onClick={() => onChoose(index)}
          onMouseEnter={() => onChoose(index)}
          aria-pressed={chosen === index}
          aria-label={`${index + 1}: ${title}`}
          className={`group absolute flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full ${PLACES[index]} ${FOCUS_RING}`}
        >
          <span
            className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-extrabold leading-none text-white shadow-lg ring-2 ring-white/80 transition-all duration-300 group-hover:scale-125 ${
              chosen === index ? "scale-125 bg-plum-800" : "bg-brand-500"
            }`}
          >
            {index + 1}
          </span>
        </button>
      ))}
    </div>
  </div>
);

export default PadHotspots;
