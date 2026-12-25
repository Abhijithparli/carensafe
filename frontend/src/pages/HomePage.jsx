import StorePage from "../components/Layout/StorePage";
import HomeSections from "../components/Home/HomeSections";
import { usePageTitle } from "../hooks/common/usePageTitle";

// Member home (/home): the same sections guests see on "/"
const HomePage = () => {
  usePageTitle("Home");
  return (
    <StorePage>
      <HomeSections />
    </StorePage>
  );
};

export default HomePage;
