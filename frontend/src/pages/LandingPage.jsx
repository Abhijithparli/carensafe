import StorePage from "../components/Layout/StorePage";
import HomeSections from "../components/Home/HomeSections";
import { usePageTitle } from "../hooks/common/usePageTitle";

// Guest home ("/"): the same sections members see on /home
const LandingPage = () => {
  // Just "CareNsafe" on the home page
  usePageTitle();
  return (
    <StorePage>
      <HomeSections />
    </StorePage>
  );
};

export default LandingPage;
