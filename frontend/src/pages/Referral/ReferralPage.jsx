import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { Gift, Loader2, LinkIcon } from "lucide-react";
import Header from "../../components/Layout/Header";
import Footer from "../../components/Layout/Footer";
import { useReferralLookup } from "../../hooks/Network/NetworkHooks";
import { usePageTitle } from "../../hooks/common/usePageTitle";
import { FRONTEND_ROUTES } from "../../constants/frontendRoutes";
import { CONTAINER, FOCUS_RING, PAGE_BACKGROUND } from "../../constants/customerTheme";
import { normalizeReferralCode, saveReferral } from "../../utils/referral";

const CARD = "rounded-3xl border border-slate-100 bg-white p-8 text-center shadow-[0_12px_40px_rgba(59,42,138,0.10)]";
const PRIMARY = `inline-flex h-12 items-center justify-center rounded-full bg-gradient-to-r from-[#3b2a8a] via-[#7c3aed] to-[#d6008a] px-7 text-[14px] font-bold text-white no-underline shadow-[0_4px_16px_rgba(214,0,138,0.30)] hover:opacity-90 transition-opacity ${FOCUS_RING}`;
const SECONDARY = `inline-flex h-12 items-center justify-center rounded-full border border-pink-200 bg-white px-7 text-[14px] font-bold text-[#d6008a] no-underline hover:bg-[#fff5fa] transition-colors ${FOCUS_RING}`;

/**
 * /r/:code: an affiliate link. A valid code is remembered (30 days, see utils/referral.js) and the visitor is invited
 * to sign up; the signup form then sends it, and the new account is placed under the referrer.
 */
const ReferralPage = () => {
  usePageTitle("You're invited");
  const { code: rawCode } = useParams();
  const code = normalizeReferralCode(rawCode);
  const isLoggedIn = useSelector((state) => Boolean(state.token.accessToken));
  const { data, isLoading, isError } = useReferralLookup(isLoggedIn ? null : code);
  const referral = data?.data;

  useEffect(() => {
    if (referral) saveReferral(referral);
  }, [referral]);

  let content;
  if (isLoggedIn) {
    content = (
      <>
        <Gift size={40} className="mx-auto text-pink-300" aria-hidden="true" />
        <h1 className="mt-4 text-[22px] font-extrabold text-[#1e1a3a]">You already have an account</h1>
        <p className="mt-2 text-[14px] text-slate-500">Referral links are for new customers. Happy shopping!</p>
        <div className="mt-6 flex justify-center">
          <Link to={FRONTEND_ROUTES.SHOP} className={PRIMARY}>
            Go to the shop
          </Link>
        </div>
      </>
    );
  } else if (isLoading) {
    content = (
      <div role="status" className="flex justify-center py-8">
        <Loader2 size={32} className="animate-spin text-[#d6008a]" aria-hidden="true" />
        <span className="sr-only">Checking your invitation…</span>
      </div>
    );
  } else if (isError || !referral) {
    content = (
      <>
        <LinkIcon size={40} className="mx-auto text-slate-300" aria-hidden="true" />
        <h1 className="mt-4 text-[22px] font-extrabold text-[#1e1a3a]">This link isn't valid anymore</h1>
        <p className="mt-2 text-[14px] text-slate-500">You can still create an account and shop with us.</p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <Link to={FRONTEND_ROUTES.SIGNUP} className={PRIMARY}>
            Create an account
          </Link>
          <Link to={FRONTEND_ROUTES.SHOP} className={SECONDARY}>
            Browse the shop
          </Link>
        </div>
      </>
    );
  } else {
    content = (
      <>
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[#7c3aed] to-[#d6008a] text-white">
          <Gift size={30} aria-hidden="true" />
        </span>
        <h1 className="mt-4 text-[24px] font-extrabold text-[#1e1a3a]">
          {referral.referrerFirstName} invited you to <span className="font-accent italic text-[#d6008a]">Care N Safe</span>
        </h1>
        <p className="mt-2 text-[14px] text-slate-500">
          Create your account to join {referral.referrerFirstName}'s community. Your invitation is saved on this device.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <Link to={FRONTEND_ROUTES.SIGNUP} className={PRIMARY}>
            Create my account
          </Link>
          <Link to={FRONTEND_ROUTES.SHOP} className={SECONDARY}>
            Browse first
          </Link>
        </div>
      </>
    );
  }

  return (
    <div className={`min-h-screen flex flex-col font-sans ${PAGE_BACKGROUND}`}>
      <Header />
      <main className="flex-1">
        <div className={`${CONTAINER} flex justify-center py-16`}>
          <div className={`w-full max-w-[520px] ${CARD}`}>{content}</div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default ReferralPage;
