import { Link } from "react-router-dom";
import { ArrowRight, FileText } from "lucide-react";
import PageHero from "../../components/Layout/PageHero";
import StorePage from "../../components/Layout/StorePage";
import { policyPath } from "../../constants/frontendRoutes";
import { POLICY_LIST } from "../../constants/policyList";
import { CARD_SURFACE, CONTAINER, FOCUS_RING } from "../../constants/customerTheme";
import { usePageTitle } from "../../hooks/common/usePageTitle";

const PoliciesPage = () => {
  usePageTitle("Policies");
  return (
    <StorePage>
      <PageHero title="Policies" lead="Everything you need to know about buying with confidence." crumbs={[{ label: "Policies" }]} />
      <ul className={`${CONTAINER} grid gap-5 py-16 sm:grid-cols-2`}>
        {POLICY_LIST.map(({ slug, title, updated }) => (
          <li key={slug}>
            <Link
              to={policyPath(slug)}
              className={`${CARD_SURFACE} ${FOCUS_RING} group flex items-center gap-4 p-6 transition-all hover:-translate-y-0.5 hover:shadow-glow`}
            >
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-600">
                <FileText aria-hidden="true" className="h-6 w-6" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-ink group-hover:text-brand-600">{title}</span>
                <span className="block text-sm text-ink-soft">Updated {updated}</span>
              </span>
              <ArrowRight aria-hidden="true" className="h-5 w-5 shrink-0 text-ink-faint transition-transform group-hover:translate-x-1" />
            </Link>
          </li>
        ))}
      </ul>
    </StorePage>
  );
};

export default PoliciesPage;
