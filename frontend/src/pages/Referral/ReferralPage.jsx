import { useEffect } from "react";
import { Navigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { Loader2 } from "lucide-react";
import { useReferralLookup } from "../../hooks/Network/NetworkHooks";
import { usePageTitle } from "../../hooks/common/usePageTitle";
import { FRONTEND_ROUTES } from "../../constants/frontendRoutes";
import { PAGE_BACKGROUND } from "../../constants/customerTheme";
import { normalizeReferralCode, saveReferral } from "../../utils/referral";

/**
 * /r/:code: an affiliate link. A valid code is remembered (30 days, see utils/referral.js) and the visitor goes
 * straight to the home page; the signup form later sends the code, and the new account is placed under the referrer.
 * Logged-in visitors and invalid codes also land on the home page (nothing is saved).
 */
const ReferralPage = () => {
  usePageTitle("You're invited");
  const { code: rawCode } = useParams();
  const code = normalizeReferralCode(rawCode);
  const isLoggedIn = useSelector((state) => Boolean(state.token.accessToken));
  const { data, isLoading } = useReferralLookup(isLoggedIn ? null : code);
  const referral = data?.data;

  useEffect(() => {
    if (referral) saveReferral(referral);
  }, [referral]);

  if (!isLoggedIn && isLoading) {
    return (
      <div role="status" className={`flex min-h-screen items-center justify-center ${PAGE_BACKGROUND}`}>
        <Loader2 size={32} className="animate-spin text-brand-600" aria-hidden="true" />
        <span className="sr-only">Loading…</span>
      </div>
    );
  }

  // The effect above still runs in this commit, before the redirect unmounts the page
  return <Navigate to={FRONTEND_ROUTES.HOME} replace />;
};

export default ReferralPage;
