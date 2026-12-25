import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { FOCUS_RING } from "../../constants/customerTheme";

// "Read the story →" link. `as` takes another link component (HomeSectionLink, "a").
const TextLink = ({ as: Component = Link, className = "", children, ...props }) => (
  <Component
    className={`group inline-flex items-center gap-2 rounded-sm text-[0.9375rem] font-semibold text-ink transition-colors hover:text-brand-500 ${FOCUS_RING} ${className}`}
    {...props}
  >
    {children}
    <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
  </Component>
);

export default TextLink;
