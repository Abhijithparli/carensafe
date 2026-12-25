import { Link } from "react-router-dom";
import { BTN_GRADIENT, BTN_LG } from "../../constants/customerTheme";

// "Nothing here yet" card: picture, title, text and one button; `children` go under the button
const EmptyCard = ({ art, title, text, to, actionLabel, children }) => (
  <div className="flex flex-col items-center rounded-card surface px-6 py-12 text-center sm:py-14">
    <img src={art} alt="" width={720} height={720} className="h-40 w-52 -rotate-6 object-contain" />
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
