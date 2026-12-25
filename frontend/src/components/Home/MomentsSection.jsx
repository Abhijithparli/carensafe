import SectionHead from "../common/SectionHead";
import { useContent } from "../../hooks/common/useContent";
import { HOME } from "../../content/home";
import { SHELL } from "../../constants/customerTheme";

// The first picture is the large one; the others share the column beside it
const MomentsSection = () => {
  const { visible, title, items } = useContent(HOME, "moments");
  if (!visible || items.length === 0) return null;
  return (
    <section aria-labelledby="moments-title" className="py-section">
      <div className={SHELL}>
        <SectionHead id="moments-title" title={title} />
        <ul className="mt-10 grid gap-x-6 gap-y-10 lg:mt-14 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:gap-x-10">
          {items.map(({ title: name, text, image }, index) => (
            <li key={index} className={index === 0 ? "flex flex-col lg:row-span-2" : "flex flex-col"}>
              <img
                src={image}
                alt=""
                loading="lazy"
                className={`w-full rounded-card object-cover ${index === 0 ? "h-80 sm:h-[30rem] lg:h-auto lg:min-h-0 lg:flex-1 lg:basis-0" : "h-64 sm:h-80 lg:h-72"}`}
              />
              <h3 className="mt-5 font-display text-2xl text-ink lg:text-3xl">{name}</h3>
              <p className="mt-1.5 max-w-[46ch] text-lg leading-relaxed text-ink-soft">{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default MomentsSection;
