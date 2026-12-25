import { useParams } from "react-router-dom";
import PageHero from "../../components/Layout/PageHero";
import StorePage from "../../components/Layout/StorePage";
import TextBlocks from "../../components/common/TextBlocks";
import NotFoundPage from "../NotFound/NotFoundPage";
import { POLICIES, POLICY_SLUGS } from "../../content/policies";
import { FRONTEND_ROUTES } from "../../constants/frontendRoutes";
import { SHELL, FOCUS_RING } from "../../constants/customerTheme";
import { useContent } from "../../hooks/common/useContent";
import { usePageTitle } from "../../hooks/common/usePageTitle";

const ListItem = (text) => (
  <span className="flex gap-3 leading-relaxed text-ink-soft">
    <span aria-hidden="true" className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />
    <span>{text}</span>
  </span>
);

const Policy = ({ slug }) => {
  const { title, updated, sections } = useContent(POLICIES, slug);
  usePageTitle(title);
  return (
    <StorePage>
      <PageHero title={title} lead={`Updated ${updated}`} crumbs={[{ label: "Policies", to: FRONTEND_ROUTES.POLICIES }, { label: title }]} />
      <div className={`${SHELL} grid gap-8 pb-8 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-14`}>
        <nav aria-label="On this page" className="hidden lg:block">
          <ol className="sticky top-32 space-y-1">
            {sections.map((section, index) => (
              <li key={index}>
                <a href={`#part-${index + 1}`} className={`block rounded-xl px-3 py-2 text-sm font-medium text-ink-soft transition-colors hover:bg-white hover:text-ink ${FOCUS_RING}`}>
                  {section.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <article className="rounded-card surface p-6 sm:p-10">
          {sections.map((section, index) => (
            <section key={index} id={`part-${index + 1}`} className="scroll-mt-32 border-b border-line py-8 first:pt-0 last:border-b-0 last:pb-0">
              <h2 className="font-display text-2xl text-ink">{section.title}</h2>
              <div className="mt-3 max-w-[70ch] space-y-4 break-words">
                <TextBlocks body={section.body} className="leading-relaxed text-ink-soft" listClass="space-y-2" renderItem={ListItem} />
              </div>
            </section>
          ))}
        </article>
      </div>
    </StorePage>
  );
};

const PolicyPage = () => {
  const { slug } = useParams();
  return POLICY_SLUGS.includes(slug) ? <Policy key={slug} slug={slug} /> : <NotFoundPage />;
};

export default PolicyPage;
