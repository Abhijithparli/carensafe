import { Coins, Loader2 } from "lucide-react";
import { useGetMyEarnings } from "../../hooks/Network/NetworkHooks";
import { formatPaise } from "../../utils/wallet";
import { formatDate } from "../../utils/date";

const CARD = "rounded-card surface";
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
      <h2 className="flex items-center gap-2 text-[16px] font-semibold text-ink">
        <Coins size={18} className="text-brand-600" aria-hidden="true" /> My earnings
      </h2>

      {isLoading ? (
        <div className="flex justify-center py-8">
          <Loader2 size={22} className="animate-spin text-brand-600" aria-label="Loading earnings" />
        </div>
      ) : isError ? (
        <p className="py-6 text-center text-[13px] font-semibold text-rose-500">Couldn't load your earnings.</p>
      ) : (
        <>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-brand-50 px-4 py-3">
              <p className="text-[12px] font-semibold text-ink-soft">To be paid</p>
              <p className="mt-0.5 text-[22px] font-bold tabular-nums text-ink">{formatPaise(earnings.totals.unpaidPaise)}</p>
            </div>
            <div className="rounded-xl bg-cream px-4 py-3">
              <p className="text-[12px] font-semibold text-ink-soft">Paid out</p>
              <p className="mt-0.5 text-[22px] font-bold tabular-nums text-ink">{formatPaise(earnings.totals.paidPaise)}</p>
            </div>
          </div>

          {earnings.entries.data.length === 0 ? (
            <p className="mt-4 text-[13px] text-ink-soft">No bonus yet. You earn when customers in your team buy products.</p>
          ) : (
            <ul className="mt-4 divide-y divide-line">
              {earnings.entries.data.slice(0, 8).map((entry) => (
                <li key={entry._id} className="flex items-start justify-between gap-3 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-[13.5px] font-semibold text-ink">
                      {entry.kind === "adjustment" ? "Adjustment" : `${entry.productName} × ${entry.quantity}`}
                    </p>
                    <p className="text-[12px] text-ink-soft">
                      {formatDate(entry.createdAt)}
                      {entry.kind === "adjustment" && entry.note && ` · ${entry.note}`}
                      {entry.buyer?.firstName && ` · ${entry.buyer.firstName}`}
                      {entry.compressedPaise > 0 && ` · includes ${formatPaise(entry.compressedPaise)} from roles below`}
                    </p>
                  </div>
                  <div className="flex flex-shrink-0 flex-col items-end gap-1">
                    <span className="text-[14px] font-bold tabular-nums text-ink">{formatPaise(entry.amountPaise)}</span>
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
