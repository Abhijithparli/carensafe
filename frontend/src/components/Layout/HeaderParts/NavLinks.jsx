import { NavLink } from "react-router-dom";
import { NAV_LINKS, FOCUS_RING, resolveNavPath } from "./navConfig";

// Centred links, wide screens only (the drawer has them below xl)
const NavLinks = ({ isLoggedIn }) => (
  <nav aria-label="Main" className="absolute left-1/2 hidden -translate-x-1/2 xl:block">
    <ul className="flex items-center gap-8 2xl:gap-10">
      {NAV_LINKS.map((link) => (
        <li key={link.label}>
          <NavLink
            to={resolveNavPath(link, isLoggedIn)}
            className={({ isActive }) =>
              `relative block whitespace-nowrap rounded-sm py-2 text-[15px] font-medium leading-none transition-colors after:absolute after:inset-x-0 after:-bottom-1 after:h-0.5 after:rounded-full after:bg-brand-500 after:transition-transform after:duration-300 ${FOCUS_RING} ${
                isActive ? "text-brand-500 after:scale-x-100" : "text-[#514555] after:scale-x-0 hover:text-ink"
              }`
            }
          >
            {link.label}
          </NavLink>
        </li>
      ))}
    </ul>
  </nav>
);

export default NavLinks;
