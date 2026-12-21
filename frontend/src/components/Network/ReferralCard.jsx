import { useState } from "react";
import { Check, Copy, Gift, QrCode, Share2 } from "lucide-react";
import { FOCUS_RING } from "../../constants/customerTheme";
import { referralLink } from "../../utils/referral";
import ReferralQrModal from "./ReferralQrModal";

const CARD = "rounded-2xl border border-slate-100 bg-white shadow-[0_4px_18px_-12px_rgba(59,42,138,0.18)]";

const REASONS = {
  no_referral_role: "Referrals aren't open yet.",
  rank_too_low: "Your role can't refer customers.",
  not_in_network: "You're not in the network yet.",
};

/**
 * A member's affiliate link: customers who sign up through it join their team. Copy uses the clipboard API, Share the
 * device share sheet when the browser has one, QR code opens a downloadable QR card of the link.
 */
const ReferralCard = ({ referral }) => {
  const [copied, setCopied] = useState(null);
  const [qrOpen, setQrOpen] = useState(false);

  if (!referral.canRefer) {
    return (
      <div className={`${CARD} flex items-center gap-3 p-5`}>
        <Gift size={22} className="flex-shrink-0 text-slate-300" aria-hidden="true" />
        <p className="text-[13.5px] text-slate-500">
          {REASONS[referral.reason] || "Referrals aren't available for your account."}
          {referral.referredCount > 0 && ` You have referred ${referral.referredCount} customer${referral.referredCount === 1 ? "" : "s"}.`}
        </p>
      </div>
    );
  }

  const link = referralLink(referral.code);
  const copy = async (text, what) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(what);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      setCopied("failed");
    }
  };
  const canShare = typeof navigator !== "undefined" && typeof navigator.share === "function";

  return (
    <div className={`${CARD} p-5`}>
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#7c3aed] to-[#d6008a] text-white">
          <Gift size={20} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 className="text-[16px] font-extrabold text-[#1e1a3a]">Invite customers</h2>
          <p className="mt-0.5 text-[13px] text-slate-500">
            Customers who create their account through your link join your team as {referral.referralRole || "customers"}.
            {" "}
            <strong className="text-[#1e1a3a]">{referral.referredCount}</strong> referred so far.
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <div className="flex min-w-0 flex-1 items-center rounded-xl border border-pink-100 bg-[#fff5fa] px-3">
          <span className="truncate py-3 font-mono text-[13px] text-[#1e1a3a]" title={link}>
            {link}
          </span>
        </div>
        <button
          type="button"
          onClick={() => copy(link, "link")}
          className={`inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#3b2a8a] via-[#7c3aed] to-[#d6008a] px-5 text-[13.5px] font-bold text-white hover:opacity-90 ${FOCUS_RING}`}
        >
          {copied === "link" ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
          {copied === "link" ? "Copied" : "Copy link"}
        </button>
        <button
          type="button"
          onClick={() => setQrOpen(true)}
          aria-haspopup="dialog"
          className={`inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-pink-200 bg-white px-5 text-[13.5px] font-bold text-[#d6008a] hover:bg-[#fff5fa] ${FOCUS_RING}`}
        >
          <QrCode size={16} aria-hidden="true" /> QR code
        </button>
        {canShare && (
          <button
            type="button"
            onClick={() => navigator.share({ title: "Care N Safe", text: "Join me on Care N Safe", url: link }).catch(() => {})}
            className={`inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-pink-200 bg-white px-5 text-[13.5px] font-bold text-[#d6008a] hover:bg-[#fff5fa] ${FOCUS_RING}`}
          >
            <Share2 size={16} aria-hidden="true" /> Share
          </button>
        )}
      </div>

      <p className="mt-3 text-[12.5px] text-slate-500">
        Or share your code{" "}
        <button
          type="button"
          onClick={() => copy(referral.code, "code")}
          className={`rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[13px] font-bold tracking-widest text-[#1e1a3a] hover:bg-slate-200 ${FOCUS_RING}`}
          aria-label={`Copy referral code ${referral.code}`}
        >
          {referral.code}
        </button>{" "}
        {copied === "code" && <span className="font-semibold text-emerald-600">Copied</span>}
        {copied === "failed" && <span className="font-semibold text-rose-500">Couldn't copy; select it instead.</span>}
        — they can enter it when signing up.
      </p>

      <ReferralQrModal open={qrOpen} onClose={() => setQrOpen(false)} link={link} code={referral.code} />
    </div>
  );
};

export default ReferralCard;
