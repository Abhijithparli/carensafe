import { useParams } from "react-router-dom";
import PageHero from "../../components/Layout/PageHero";
import StorePage from "../../components/Layout/StorePage";
import TextBlocks from "../../components/common/TextBlocks";
import NotFoundPage from "../NotFound/NotFoundPage";
import { FRONTEND_ROUTES } from "../../constants/frontendRoutes";
import { POLICY_CONTENT } from "../../constants/policyContent";
import { POLICY_LIST } from "../../constants/policyList";
import { CARD_SURFACE, CONTAINER } from "../../constants/customerTheme";
import { usePageTitle } from "../../hooks/common/usePageTitle";

const ListItem = (text) => (
  <span className="flex gap-2 leading-relaxed text-ink-soft">
    <span aria-hidden="true" className="text-brand-500">
      ›
    </span>
    {text}
  </span>
);

const Policy = ({ slug, title, updated }) => {
  usePageTitle(title);
  return (
    <StorePage>
      <PageHero
        title={title}
        lead={`Last updated ${updated}`}
        crumbs={[{ label: "Policies", to: FRONTEND_ROUTES.POLICIES }, { label: title }]}
      />
      <div className={`${CONTAINER} py-16`}>
        <article className="mx-auto max-w-5xl space-y-6">
          {POLICY_CONTENT[slug].map((section, index) => (
            <section key={`${index}-${section.title}`} className={`${CARD_SURFACE} border-t-4 border-t-brand-400 p-6 sm:p-8`}>
              <h2 className="border-b border-line pb-3 font-display text-xl text-ink">{section.title}</h2>
              <div className="mt-4 space-y-3 break-words">
                <TextBlocks blocks={section.blocks} className="leading-relaxed text-ink-soft" listClass="space-y-2" renderItem={ListItem} />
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
  const policy = POLICY_LIST.find((item) => item.slug === slug);
  return policy ? <Policy {...policy} /> : <NotFoundPage />;
};

export default PolicyPage;
