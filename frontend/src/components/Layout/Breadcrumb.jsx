import { Fragment } from "react";
import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { FRONTEND_ROUTES } from "../../constants/frontendRoutes";
import { FOCUS_RING } from "../../constants/customerTheme";

// "Home › Shop › Product": items = [{ label, to }], the last one (no `to`) is the current page. Home is added.
const Breadcrumb = ({ items, className = "" }) => (
  <nav aria-label="Breadcrumb" className={className}>
    <ol className="flex flex-wrap items-center gap-1.5 text-sm text-ink-soft">
      {[{ label: "Home", to: FRONTEND_ROUTES.LANDING }, ...items].map(({ label, to }, index) => (
        <Fragment key={label}>
          {index > 0 && (
            <li aria-hidden="true">
              <ChevronRight className="h-4 w-4 text-ink-faint" />
            </li>
          )}
          <li className="min-w-0">
            {to ? (
              <Link to={to} className={`rounded-sm hover:text-brand-500 ${FOCUS_RING}`}>
                {label}
              </Link>
            ) : (
              <span aria-current="page" className="font-medium text-ink">
                {label}
              </span>
            )}
          </li>
        </Fragment>
      ))}
    </ol>
  </nav>
);

export default Breadcrumb;
