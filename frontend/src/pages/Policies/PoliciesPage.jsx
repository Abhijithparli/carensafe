import { Link } from "react-router-dom";
import { ArrowRight, FileText } from "lucide-react";
import PageHero from "../../components/Layout/PageHero";
import StorePage from "../../components/Layout/StorePage";
import { POLICIES, POLICY_SLUGS } from "../../content/policies";
import { policyPath } from "../../constants/frontendRoutes";
import { SHELL, FOCUS_RING } from "../../constants/customerTheme";
import { usePageContent } from "../../hooks/common/useContent";
import { usePageTitle } from "../../hooks/common/usePageTitle";

const PoliciesPage = () => {
  const content = usePageContent(POLICIES);
  usePageTitle("Policies");
  return (
    <StorePage>
      <PageHero title={content.overview.title} lead={content.overview.text} crumbs={[{ label: "Policies" }]} />
      <ul className={`${SHELL} grid gap-5 pb-8 pt-10 sm:grid-cols-2 sm:pt-14`}>
        {POLICY_SLUGS.map((slug) => (
          <li key={slug}>
            <Link
              to={policyPath(slug)}
              className={`surface surface-lift group flex h-full items-center gap-5 rounded-card p-6 sm:p-8 ${FOCUS_RING}`}
            >
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-[20px] bg-brand-gradient text-white">
                <FileText aria-hidden="true" className="h-6 w-6" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-display text-2xl text-ink">{content[slug].title}</span>
                <span className="mt-1 block text-sm text-ink-soft">Updated {content[slug].updated}</span>
              </span>
              <ArrowRight aria-hidden="true" className="h-5 w-5 shrink-0 text-ink-faint transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </li>
        ))}
      </ul>
    </StorePage>
  );
};

export default PoliciesPage;
