import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { homeSectionPath } from "../../constants/frontendRoutes";

// Link to a home page section, for guests ("/#why") and members ("/home#why")
const HomeSectionLink = ({ section, ...props }) => {
  const isLoggedIn = useSelector((state) => Boolean(state.token.accessToken));
  return <Link to={homeSectionPath(section, isLoggedIn)} {...props} />;
};

export default HomeSectionLink;
