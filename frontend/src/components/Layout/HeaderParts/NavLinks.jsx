import { NavLink } from "react-router-dom";
import { SITE } from "../../../content/site";
import { useContent } from "../../../hooks/common/useContent";
import { NAV_LINKS, FOCUS_RING, resolveNavPath } from "./navConfig";

const LINK =
  "relative isolate block whitespace-nowrap rounded-full px-3 py-3 text-[15px] font-medium leading-none transition-colors duration-300 before:absolute before:inset-0 before:-z-10 before:rounded-full before:transition-all before:duration-500 before:ease-glide after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:rounded-full after:bg-brand-500 after:transition-transform after:duration-300 min-[1400px]:px-4 min-[1400px]:after:inset-x-4";
// The current page is underlined in the bar at the top of the page, and a soft pill in the floating bar. The words don't move.
const BAR = { active: "text-brand-500 before:opacity-0", other: "text-[#514555] before:opacity-0 after:scale-x-0 hover:text-ink hover:after:scale-x-100" };
const FLOATING = {
  active: "text-brand-600 before:bg-gradient-to-r before:from-brand-500/14 before:to-iris-500/16 after:scale-x-0",
  other: "text-[#514555] before:scale-75 before:bg-white/80 before:opacity-0 after:scale-x-0 hover:text-ink hover:before:scale-100 hover:before:opacity-100",
};

// Centred links, wide screens only (below xl the tab bar and its menu have them)
const NavLinks = ({ isLoggedIn, isFloating }) => {
  const names = useContent(SITE, "menu");
  const look = isFloating ? FLOATING : BAR;
  return (
    <nav aria-label="Main" className="absolute left-1/2 hidden -translate-x-1/2 xl:block">
      <ul className="flex items-center 2xl:gap-2">
        {NAV_LINKS.map((link) => (
          <li key={link.name}>
            <NavLink to={resolveNavPath(link, isLoggedIn)} className={({ isActive }) => `${LINK} ${FOCUS_RING} ${isActive ? look.active : look.other}`}>
              {names[link.name]}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
};

export default NavLinks;
