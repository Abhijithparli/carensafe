import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { FRONTEND_ROUTES } from "../../constants/frontendRoutes";

/**
 * Link whose address comes from editable content: a page ("/shop"), a home section ("/#sizes"), a spot on this page
 * ("#guides") or a web / mail / phone address. Anything else goes to the home page.
 */
const ContentLink = ({ to = "", ...props }) => {
  const isLoggedIn = useSelector((state) => Boolean(state.token.accessToken));
  const address = to.trim();
  if (address.startsWith("#")) return <a href={address} {...props} />;
  if (/^https?:\/\//i.test(address)) return <a href={address} target="_blank" rel="noopener noreferrer" {...props} />;
  if (/^(mailto|tel):/i.test(address)) return <a href={address} {...props} />;

  const path = address.startsWith("/") && !address.startsWith("//") ? address : FRONTEND_ROUTES.LANDING;
  // Members have their own home address; "/" would drop the #section
  const isHome = path === "/" || path.startsWith("/#");
  return <Link to={isLoggedIn && isHome ? `${FRONTEND_ROUTES.HOME}${path.slice(1)}` : path} {...props} />;
};

export default ContentLink;
