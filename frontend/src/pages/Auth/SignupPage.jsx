import SignupForm from "../../components/Auth/SignupForm";
import AuthShowcase, { AuthShowcaseCompact } from "../../components/Auth/AuthShowcase";
import Header from "../../components/Layout/Header";
import Footer from "../../components/Layout/Footer";
import { PAGE_BACKGROUND } from "../../constants/customerTheme";
import { usePageTitle } from "../../hooks/common/usePageTitle";
import { CHRISTMAS } from "../../utils/season";
import SantaSleigh, { SANTA_BAND_SPACE } from "../../components/Seasonal/SantaSleigh";

const SignupPage = () => {
  usePageTitle("Sign Up");
  return (
    <div className={`min-h-screen flex flex-col font-sans ${PAGE_BACKGROUND}`}>
      <Header />

      {/* Phones: the form alone, edge to edge (it pads itself); the brand strip shows from md */}
      {/* Christmas: extra room at the top for Santa's sky band */}
      <main
        className={`relative flex-1 overflow-x-clip pb-10 md:px-6 md:pb-12 lg:pb-14 ${CHRISTMAS ? SANTA_BAND_SPACE : "pt-2 md:pt-12 lg:pt-14"}`}
      >
        {CHRISTMAS && <SantaSleigh />}
        <div className="mx-auto grid w-full max-w-[1320px] grid-cols-1 items-center gap-6 xl:items-stretch xl:grid-cols-[minmax(0,1fr)_440px] xl:gap-12">
          {/* Brand panel with the photo (wide screens), short strip below the form (tablets, small laptops) */}
          <AuthShowcase variant="signup" />

          {/* The form comes first: at the top of the column beside the panel, and above the strip on smaller screens */}
          <div className="flex flex-col items-center gap-5 xl:items-end xl:justify-start">
            <SignupForm />
            <AuthShowcaseCompact variant="signup" className="max-w-[420px]" />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default SignupPage;
