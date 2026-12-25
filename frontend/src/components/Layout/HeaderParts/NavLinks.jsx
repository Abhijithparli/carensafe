import { NavLink } from "react-router-dom";
import { SITE } from "../../../content/site";
import { useContent } from "../../../hooks/common/useContent";
import { NAV_LINKS, FOCUS_RING, resolveNavPath } from "./navConfig";

// Centred links, wide screens only (the drawer has them below xl)
const NavLinks = ({ isLoggedIn }) => {
  const names = useContent(SITE, "menu");
  return (
  <nav aria-label="Main" className="absolute left-1/2 hidden -translate-x-1/2 xl:block">
    <ul className="flex items-center gap-1 2xl:gap-2">
      {NAV_LINKS.map((link) => (
        <li key={link.name}>
          <NavLink
            to={resolveNavPath(link, isLoggedIn)}
            className={({ isActive }) =>
              `relative isolate block whitespace-nowrap rounded-full px-4 py-3 text-[15px] font-medium leading-none transition-colors duration-300 before:absolute before:inset-0 before:-z-10 before:rounded-full before:transition-all before:duration-500 before:ease-glide ${FOCUS_RING} ${
                isActive ? "text-brand-600 before:bg-gradient-to-r before:from-brand-500/14 before:to-iris-500/16" : "text-[#514555] before:scale-75 before:bg-white/80 before:opacity-0 hover:text-ink hover:before:scale-100 hover:before:opacity-100"
              }`
            }
          >
            {names[link.name]}
          </NavLink>
        </li>
      ))}
    </ul>
  </nav>
  );
};

export default NavLinks;
