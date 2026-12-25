import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import PageHero from "../../components/Layout/PageHero";
import StorePage from "../../components/Layout/StorePage";
import TextBlocks from "../../components/common/TextBlocks";
import NotFoundPage from "../NotFound/NotFoundPage";
import { FRONTEND_ROUTES, healthArticlePath } from "../../constants/frontendRoutes";
import { HEALTH_ARTICLES } from "../../constants/healthArticleContent";
import { HEALTH_DISCLAIMER, HEALTH_GUIDES, HEALTH_SOURCES } from "../../constants/healthGuides";
import { CONTAINER, FOCUS_RING } from "../../constants/customerTheme";
import { usePageTitle } from "../../hooks/common/usePageTitle";

const BODY = "text-[1.0625rem] leading-[1.75] text-ink-soft";
const MORE_GUIDES = 3;

const ListItem = (text) => (
  <span className={`flex gap-3 ${BODY}`}>
    <span aria-hidden="true" className="mt-[0.75rem] h-1.5 w-1.5 shrink-0 rounded-full bg-brand-400" />
    <span>{text}</span>
  </span>
);

const Article = ({ guide, index }) => {
  usePageTitle(guide.title);
  // The next guides in reading order, starting over after the last one
  const more = Array.from({ length: MORE_GUIDES }, (_, i) => HEALTH_GUIDES[(index + 1 + i) % HEALTH_GUIDES.length]);

  return (
    <StorePage>
      <PageHero
        title={guide.title}
        lead={guide.summary}
        crumbs={[{ label: "Menstrual Health", to: FRONTEND_ROUTES.MENSTRUAL_HEALTH }, { label: guide.topic }]}
      />
      <div className={`${CONTAINER} py-14 sm:py-16 lg:py-20`}>
        <div className="mx-auto max-w-[728px]">
          <article>
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.6875rem] font-bold uppercase tracking-[0.16em] text-brand-500">
              {guide.topic}
              <span className="font-semibold text-ink-faint">· {guide.minutes} min read</span>
            </p>
            <div className="mt-10 space-y-10">
              {HEALTH_ARTICLES[guide.slug].map(({ title, blocks }) => (
                <section key={title}>
                  <h2 className="border-t border-plum-800/12 pt-6 font-display text-[1.625rem] leading-snug text-ink sm:text-[1.875rem]">
                    {title}
                  </h2>
                  <div className="mt-5 space-y-5">
                    <TextBlocks blocks={blocks} className={BODY} listClass="space-y-3" renderItem={ListItem} />
                  </div>
                </section>
              ))}
            </div>
          </article>

          <aside className="mt-14 border-l-2 border-brand-200 pl-5">
            <p className="text-[0.9375rem] leading-[1.7] text-ink">
              If you are concerned about your symptoms, speak with a qualified healthcare professional.
            </p>
            <p className="mt-3 text-xs leading-relaxed text-ink-faint">{HEALTH_DISCLAIMER}</p>
            <p className="mt-2 text-xs leading-relaxed text-ink-faint">Sources: {HEALTH_SOURCES}</p>
          </aside>

          <nav aria-labelledby="more-guides" className="mt-14">
            <h2 id="more-guides" className="font-sans text-[0.6875rem] font-bold uppercase tracking-[0.18em] text-ink-faint">
              Keep reading
            </h2>
            <ul className="mt-4">
              {more.map(({ slug, topic, title }) => (
                <li key={slug}>
                  <Link
                    to={healthArticlePath(slug)}
                    className={`group flex items-start justify-between gap-6 border-t border-plum-800/12 py-5 ${FOCUS_RING}`}
                  >
                    <span className="min-w-0">
                      <span className="block text-[0.625rem] font-bold uppercase tracking-[0.16em] text-brand-500">{topic}</span>
                      <span className="mt-2 block font-display text-[1.25rem] leading-snug text-ink transition-colors duration-300 group-hover:text-brand-600">
                        {title}
                      </span>
                    </span>
                    <ArrowUpRight
                      aria-hidden="true"
                      className="mt-1 h-4 w-4 shrink-0 text-ink-faint transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand-500"
                    />
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              to={FRONTEND_ROUTES.MENSTRUAL_HEALTH}
              className={`group mt-8 inline-flex items-center gap-2 rounded-sm text-sm font-semibold text-ink transition-colors hover:text-brand-600 ${FOCUS_RING}`}
            >
              <ArrowLeft aria-hidden="true" className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-0.5" />
              All menstrual health guides
            </Link>
          </nav>
        </div>
      </div>
    </StorePage>
  );
};

const HealthArticlePage = () => {
  const { slug } = useParams();
  const index = HEALTH_GUIDES.findIndex((guide) => guide.slug === slug);
  return index >= 0 ? <Article guide={HEALTH_GUIDES[index]} index={index} /> : <NotFoundPage />;
};

export default HealthArticlePage;
