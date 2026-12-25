import { useContent } from "../../hooks/common/useContent";
import { HOME } from "../../content/home";

// Photos of the materials, wall to wall
const MaterialsSection = () => {
  const { visible, title, items } = useContent(HOME, "materials");
  if (!visible || items.length === 0) return null;
  return (
    <section aria-labelledby="materials-title">
      <h2 id="materials-title" className="sr-only">
        {title}
      </h2>
      <ul className="grid sm:auto-cols-fr sm:grid-flow-col">
        {items.map(({ title: name, text, image }, index) => (
          <li key={index} className="group relative h-72 overflow-hidden sm:h-[26rem] lg:h-[34rem]">
            <img src={image} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-1000 ease-glide group-hover:scale-105" />
            <div className="glass absolute inset-x-4 bottom-4 rounded-2xl px-5 py-4 lg:inset-x-6 lg:bottom-6">
              <h3 className="font-display text-xl text-ink lg:text-2xl">{name}</h3>
              <p className="mt-1 leading-snug text-ink">{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default MaterialsSection;
