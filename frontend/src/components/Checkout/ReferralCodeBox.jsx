import { useId, useState } from "react";
import toast from "react-hot-toast";
import { BadgeCheck, Gift, Loader2 } from "lucide-react";
import { FOCUS_RING } from "../../constants/customerTheme";
import { useApplyReferralCode, useMyReferralStatus } from "../../hooks/Network/NetworkHooks";
import { clearReferral, getReferral, normalizeReferralCode } from "../../utils/referral";
import { getErrorMessage } from "../../utils/errorMessage";

/**
 * Checkout: customers who were never referred can add the referral code someone gave them (once). It's prefilled from
 * a /r/<code> link they opened earlier. Hidden while loading, on errors, and for accounts that can't add one.
 */
const ReferralCodeBox = () => {
  const inputId = useId();
  const hintId = useId();
  const { data, isLoading, isError } = useMyReferralStatus();
  const { mutate, isPending } = useApplyReferralCode();
  const [code, setCode] = useState(() => getReferral()?.code || "");
  const [error, setError] = useState("");
  const status = data?.data;

  if (isLoading || isError || !status) return null;

  if (status.referred) {
    return (
      <p className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-4 text-[13px] font-semibold text-emerald-700">
        <BadgeCheck size={17} aria-hidden="true" className="flex-shrink-0" />
        Referred by {status.referrerFirstName || "a Care N Safe member"}
      </p>
    );
  }
  if (!status.canApply) return null;

  const handleSubmit = (event) => {
    event.preventDefault();
    const normalized = normalizeReferralCode(code);
    if (normalized.length < 4) {
      setError("Enter the referral code you were given.");
      return;
    }
    setError("");
    mutate(normalized, {
      onSuccess: (res) => {
        clearReferral();
        toast.success(`Referral added: thanks to ${res?.data?.referrerFirstName || "your friend"}!`);
      },
      onError: (err) => setError(getErrorMessage(err)),
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-5 border-t border-slate-100 pt-4">
      <label htmlFor={inputId} className="flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-wide text-slate-500">
        <Gift size={14} aria-hidden="true" className="text-[#d6008a]" />
        Have a referral code?
      </label>
      <div className="mt-1.5 flex gap-2">
        <input
          id={inputId}
          value={code}
          onChange={(event) => {
            setCode(event.target.value.toUpperCase());
            if (error) setError("");
          }}
          placeholder="e.g. 7KQ2M9XA"
          autoComplete="off"
          maxLength={20}
          aria-invalid={Boolean(error)}
          aria-describedby={hintId}
          className="h-11 min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3.5 font-mono text-[14px] tracking-wider text-slate-800 placeholder:font-sans placeholder:tracking-normal placeholder:text-slate-300 outline-none focus:border-[#d6008a] focus:shadow-[0_0_0_3px_rgba(214,0,138,0.12)] aria-[invalid=true]:border-rose-300"
        />
        <button
          type="submit"
          disabled={isPending}
          className={`inline-flex h-11 flex-shrink-0 items-center gap-1.5 rounded-xl border border-[#d6008a] px-4 text-[13.5px] font-bold text-[#d6008a] hover:bg-[#fff5fa] hover:text-[#9d0063] disabled:opacity-60 transition-colors ${FOCUS_RING}`}
        >
          {isPending && <Loader2 size={15} aria-hidden="true" className="animate-spin" />}
          Apply
        </button>
      </div>
      <p id={hintId} className={`mt-1.5 text-[12px] ${error ? "font-medium text-rose-600" : "text-slate-500"}`} role={error ? "alert" : undefined}>
        {error || "Got a code from a friend? Add it once to join their team."}
      </p>
    </form>
  );
};

export default ReferralCodeBox;
