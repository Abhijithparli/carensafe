import BeliefSection from "./BeliefSection";
import CommitmentSection from "./CommitmentSection";
import HealthSection from "./HealthSection";
import HomeHero from "./HomeHero";
import HomeProducts from "./HomeProducts";
import LayersSection from "./LayersSection";
import RealLifeSection from "./RealLifeSection";
import ResponsibilitySection from "./ResponsibilitySection";
import ReviewsSection from "./ReviewsSection";
import { FaqSection, StartSection } from "./StartSection";
import TechnologySection from "./TechnologySection";
import WhySection from "./WhySection";

// The home page, shared by the guest landing page ("/") and the member home ("/home"). Texts and pictures: content/home.js
const HomeSections = () => (
  <>
    <HomeHero />
    <BeliefSection />
    <HomeProducts />
    <WhySection />
    <LayersSection />
    <TechnologySection />
    <RealLifeSection />
    <ReviewsSection />
    <ResponsibilitySection />
    <HealthSection />
    <CommitmentSection />
    <FaqSection />
    <StartSection />
  </>
);

export default HomeSections;
