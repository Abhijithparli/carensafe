import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Clock } from "lucide-react";
import PageHero from "../../components/Layout/PageHero";
import StorePage from "../../components/Layout/StorePage";
import TextBlocks from "../../components/common/TextBlocks";
import NotFoundPage from "../NotFound/NotFoundPage";
import { ARTICLES, GUIDE_SLUGS } from "../../content/articles";
import { HEALTH } from "../../content/health";
import { FRONTEND_ROUTES, healthArticlePath } from "../../constants/frontendRoutes";
import { SHELL, FOCUS_RING } from "../../constants/customerTheme";
import { useContent, usePageContent } from "../../hooks/common/useContent";
import { usePageTitle } from "../../hooks/common/usePageTitle";

const BODY = "text-lg leading-[1.75] text-ink-soft";
const MORE_GUIDES = 3;

const ListItem = (text) => (
  <span className={`flex gap-3 ${BODY}`}>
    <span aria-hidden="true" className="mt-[0.8rem] h-2 w-2 shrink-0 rounded-full bg-brand-gradient" />
    <span>{text}</span>
  </span>
);

const Article = ({ slug }) => {
  const guides = usePageContent(ARTICLES);
  const { title, topic, summary, minutes, image, sections } = guides[slug];
  const { advice, disclaimer, sources } = useContent(HEALTH, "notes");
  usePageTitle(title);
  // The next guides in reading order, starting over after the last one
  const index = GUIDE_SLUGS.indexOf(slug);
  const more = Array.from({ length: MORE_GUIDES }, (_, i) => GUIDE_SLUGS[(index + 1 + i) % GUIDE_SLUGS.length]);

  return (
    <StorePage>
      <PageHero
        title={title}
        lead={summary}
        crumbs={[{ label: "Menstrual Health", to: FRONTEND_ROUTES.MENSTRUAL_HEALTH }, { label: topic }]}
      />
      <div className={SHELL}>
        <img src={image} alt="" width={900} height={675} className="mt-10 h-64 w-full rounded-panel object-cover sm:h-96" />
        <div className="mx-auto mt-12 max-w-[46rem]">
          <p className="flex items-center gap-2 text-sm font-semibold text-brand-600">
            <Clock aria-hidden="true" className="h-4 w-4" />
            {minutes} min read
          </p>
          <article className="mt-8 space-y-12">
            {sections.map((section, i) => (
              <section key={i}>
                <h2 className="font-display text-[1.75rem] leading-tight text-ink sm:text-[2.125rem]">{section.title}</h2>
                <div className="mt-4 space-y-5">
                  <TextBlocks body={section.body} className={BODY} listClass="space-y-3" renderItem={ListItem} />
                </div>
              </section>
            ))}
          </article>

          <aside className="mt-14 rounded-card bg-iris-100 p-7">
            <p className="font-semibold text-ink">{advice}</p>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">{disclaimer}</p>
            <p className="mt-2 text-xs leading-relaxed text-ink-soft">Sources: {sources}</p>
          </aside>
        </div>

        <nav aria-label="More guides" className="mt-16">
          <ul className="grid gap-5 md:grid-cols-3">
            {more.map((name) => (
              <li key={name}>
                <Link
                  to={healthArticlePath(name)}
                  className={`surface surface-lift flex h-full items-center gap-4 rounded-card p-3 ${FOCUS_RING}`}
                >
                  <img src={guides[name].image} alt="" loading="lazy" className="h-20 w-20 shrink-0 rounded-[18px] object-cover" />
                  <span>
                    <span className="block text-xs font-semibold text-brand-600">{guides[name].topic}</span>
                    <span className="mt-1 block font-semibold leading-snug text-ink">{guides[name].title}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <Link to={FRONTEND_ROUTES.MENSTRUAL_HEALTH} className={`mt-8 inline-flex min-h-11 items-center gap-2 rounded-sm font-semibold text-ink hover:text-brand-600 ${FOCUS_RING}`}>
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            All guides
          </Link>
        </nav>
      </div>
    </StorePage>
  );
};

const HealthArticlePage = () => {
  const { slug } = useParams();
  return GUIDE_SLUGS.includes(slug) ? <Article key={slug} slug={slug} /> : <NotFoundPage />;
};

export default HealthArticlePage;
