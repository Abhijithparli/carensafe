import Breadcrumb from "./Breadcrumb";
import { CONTAINER } from "../../constants/customerTheme";

// Title band on top of inner pages: breadcrumb, big heading, optional lead line. `crumbs`: see Breadcrumb.
const PageHero = ({ title, lead, crumbs, children }) => (
  <section className="relative overflow-hidden border-b border-line bg-wellness">
    <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 h-72 w-72 rounded-full bg-brand-200/40 blur-3xl" />
    <div className={`${CONTAINER} relative py-12 sm:py-16`}>
      <Breadcrumb items={crumbs} />
      <h1 className="mt-4 max-w-4xl break-words font-display text-4xl text-ink sm:text-5xl">{title}</h1>
      {lead && <p className="mt-3 max-w-2xl text-lg text-ink-soft">{lead}</p>}
      {children}
    </div>
  </section>
);

export default PageHero;
