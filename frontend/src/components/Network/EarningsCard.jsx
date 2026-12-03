import { Coins, Loader2 } from "lucide-react";
import { useGetMyEarnings } from "../../hooks/Network/NetworkHooks";
import { formatPaise } from "../../utils/wallet";
import { formatDate } from "../../utils/date";

const CARD = "rounded-2xl border border-slate-100 bg-white shadow-[0_4px_18px_-12px_rgba(59,42,138,0.18)]";
const STATUS = {
  credited: { label: "To be paid", className: "bg-amber-50 text-amber-800" },
  paid: { label: "Paid", className: "bg-emerald-50 text-emerald-700" },
};

/**
 * The member's level bonus on My Network: what's owed (credited to their wallet, paid out by the team) and the latest
 * bonuses with how each was made up (own role amount + amounts compressed up from roles below).
 */
const EarningsCard = () => {
  const { data, isLoading, isError } = useGetMyEarnings();
  const earnings = data?.data;

  return (
    <div className={`${CARD} p-5`}>
      <h2 className="flex items-center gap-2 text-[16px] font-extrabold text-[#1e1a3a]">
        <Coins size={18} className="text-[#d6008a]" aria-hidden="true" /> My earnings
      </h2>

      {isLoading ? (
        <div className="flex justify-center py-8">
          <Loader2 size={22} className="animate-spin text-[#d6008a]" aria-label="Loading earnings" />
        </div>
      ) : isError ? (
        <p className="py-6 text-center text-[13px] font-semibold text-rose-500">Couldn't load your earnings.</p>
      ) : (
        <>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-[#fff5fa] px-4 py-3">
              <p className="text-[12px] font-semibold text-slate-500">To be paid</p>
              <p className="mt-0.5 text-[22px] font-extrabold tabular-nums text-[#1e1a3a]">{formatPaise(earnings.totals.unpaidPaise)}</p>
            </div>
            <div className="rounded-xl bg-slate-50 px-4 py-3">
              <p className="text-[12px] font-semibold text-slate-500">Paid out</p>
              <p className="mt-0.5 text-[22px] font-extrabold tabular-nums text-[#1e1a3a]">{formatPaise(earnings.totals.paidPaise)}</p>
            </div>
          </div>

          {earnings.entries.data.length === 0 ? (
            <p className="mt-4 text-[13px] text-slate-500">No bonus yet. You earn when customers in your team buy products.</p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100">
              {earnings.entries.data.slice(0, 8).map((entry) => (
                <li key={entry._id} className="flex items-start justify-between gap-3 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-[13.5px] font-semibold text-[#1e1a3a]">
                      {entry.productName} × {entry.quantity}
                    </p>
                    <p className="text-[12px] text-slate-500">
                      {formatDate(entry.createdAt)}
                      {entry.buyer?.firstName && ` · ${entry.buyer.firstName}`}
                      {entry.compressedPaise > 0 && ` · includes ${formatPaise(entry.compressedPaise)} from roles below`}
                    </p>
                  </div>
                  <div className="flex flex-shrink-0 flex-col items-end gap-1">
                    <span className="text-[14px] font-bold tabular-nums text-[#1e1a3a]">{formatPaise(entry.amountPaise)}</span>
                    <span className={`rounded-full px-2 py-0.5 text-[10.5px] font-bold ${STATUS[entry.status]?.className || ""}`}>{STATUS[entry.status]?.label}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
};

export default EarningsCard;
