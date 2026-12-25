import { Link } from "react-router-dom";
import { BTN_GRADIENT, BTN_LG } from "../../constants/customerTheme";

// "Nothing here yet" card: icon, title, text and one button; `children` go under the button
const EmptyCard = ({ icon: Icon, title, text, to, actionLabel, children }) => (
  <div className="flex flex-col items-center rounded-card border border-line bg-white px-6 py-16 text-center sm:py-20">
    <span className="grid h-16 w-16 place-items-center rounded-full bg-brand-50 text-brand-500">
      <Icon aria-hidden="true" className="h-7 w-7" />
    </span>
    <p className="mt-6 font-display text-2xl text-ink">{title}</p>
    <p className="mt-2 max-w-sm text-ink-soft">{text}</p>
    {to && (
      <Link to={to} className={`${BTN_GRADIENT} ${BTN_LG} mt-7`}>
        {actionLabel}
      </Link>
    )}
    {children}
  </div>
);

export default EmptyCard;
