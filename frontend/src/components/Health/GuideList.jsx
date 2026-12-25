import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Search } from "lucide-react";
import { HEALTH_GUIDES } from "../../constants/healthGuides";
import { healthArticlePath } from "../../constants/frontendRoutes";
import { CONTAINER, FOCUS_RING, INPUT_BASE } from "../../constants/customerTheme";

// Education hub: the seven guides with a search box
const GuideList = () => {
  const [search, setSearch] = useState("");
  const words = search.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const guides = HEALTH_GUIDES.filter(({ topic, title, summary }) => {
    const text = `${topic} ${title} ${summary}`.toLowerCase();
    return words.every((word) => text.includes(word));
  });

  return (
    <section id="resources" aria-labelledby="resources-title" className="scroll-mt-16 bg-white py-section">
      <div className={CONTAINER}>
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="eyebrow text-ink-soft">Education hub</p>
            <h2 id="resources-title" className="display-lg mt-5 text-ink">
              Learn. Understand. Take care.
            </h2>
            <p className="mt-5 max-w-[52ch] text-lg leading-relaxed text-ink-soft">
              Seven guides, written to be read once and remembered - not to be scrolled past.
            </p>
          </div>
          <div className="relative w-full lg:w-[20rem]">
            <label htmlFor="health-search" className="sr-only">
              Search the education hub
            </label>
            <Search aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" />
            <input
              id="health-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search cycle, pain, hygiene…"
              className={`${INPUT_BASE} h-12 rounded-full border-plum-800/12 bg-cream pl-11`}
            />
          </div>
        </div>
        <p aria-live="polite" className="mt-8 text-[0.8125rem] text-ink-faint">
          {guides.length > 0 ? `${guides.length} ${guides.length === 1 ? "guide" : "guides"}` : "No guide matches your search. Try “cycle”, “pain” or “hygiene”."}
        </p>
        <ul className="mt-6 grid gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
          {guides.map(({ slug, topic, title, summary, minutes }) => (
            <li key={slug}>
              <Link
                to={healthArticlePath(slug)}
                className={`group flex h-full flex-col border-t border-plum-800/12 py-7 ${FOCUS_RING}`}
              >
                <span className="flex items-start justify-between gap-4">
                  <span className="text-[0.6875rem] font-bold uppercase tracking-[0.16em] text-brand-500">{topic}</span>
                  <ArrowUpRight
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 text-ink-faint transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand-500"
                  />
                </span>
                <span className="mt-4 font-display text-[1.375rem] leading-snug text-ink transition-colors duration-300 group-hover:text-brand-600">{title}</span>
                <span className="mt-3 text-[0.9375rem] leading-[1.7] text-ink-soft">{summary}</span>
                <span className="mt-5 text-xs text-ink-faint">{minutes} min read</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default GuideList;
