import Breadcrumb from "./Breadcrumb";
import { SHELL } from "../../constants/customerTheme";

// Soft title band on top of inner pages: breadcrumb, small caps line, heading, optional lead. `crumbs`: see Breadcrumb.
const PageHero = ({ eyebrow, title, lead, crumbs, children }) => (
  <section className="relative overflow-hidden border-b border-line bg-wellness">
    <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-28 h-80 w-80 rounded-full bg-brand-200/30 blur-3xl" />
    <div className={`${SHELL} relative flex min-h-[228px] flex-col justify-center py-11 sm:min-h-[248px] sm:py-12`}>
      <Breadcrumb items={crumbs} />
      {eyebrow && <p className="eyebrow mt-5 text-ink-soft">{eyebrow}</p>}
      <h1 className={`max-w-4xl break-words font-display text-[clamp(2rem,4.2vw,3.25rem)] leading-[1.05] text-ink ${eyebrow ? "mt-2.5" : "mt-5"}`}>{title}</h1>
      {lead && <p className="mt-3 max-w-2xl text-[0.9375rem] leading-relaxed text-ink-soft sm:text-base">{lead}</p>}
      {children}
    </div>
  </section>
);

export default PageHero;
