import { useState } from "react";
import toast from "react-hot-toast";
import { Calculator, Coins, Loader2 } from "lucide-react";
import ConfirmDialog from "../../common/ConfirmDialog";
import AdjustBonusModal from "../Network/AdjustBonusModal";
import { memberName } from "../Network/networkStyles";
import OrderHierarchyCard from "./OrderHierarchyCard";
import { useCalculateOrderBonus, useGetOrderBonus } from "../../../hooks/Admin/BonusHooks";
import { getErrorMessage } from "../../../utils/errorMessage";
import { formatPaise } from "../../../utils/wallet";
import { formatDate } from "../../../utils/date";
import { ADMIN_CARD, ADMIN_PRIMARY_BUTTON } from "./adminOrderStyles";

// States come from the API (bonus.service.js #assessLines)
const LINE_STATES = {
  calculated: { label: "Calculated", className: "bg-emerald-50 text-emerald-700" },
  ready: { label: "Not calculated", className: "bg-amber-50 text-amber-800", hint: "Calculating it now would credit:" },
  no_amounts: { label: "No bonus amounts set", className: "bg-rose-50 text-rose-700", hint: "This product had no level bonus amounts, so nobody earned from it." },
  nothing_due: { label: "Nothing due", className: "bg-slate-100 text-slate-600", hint: "The product's amounts are for roles that don't earn from this buyer." },
  not_eligible: { label: "Not eligible", className: "bg-slate-100 text-slate-600", hint: "No bonus: the item was cancelled or returned, the order isn't paid, or the buyer isn't in the network." },
};
const ENTRY_STATUS = {
  credited: { label: "Unpaid", className: "bg-amber-50 text-amber-800" },
  paid: { label: "Paid", className: "bg-emerald-50 text-emerald-700" },
  unallocated: { label: "Company keeps", className: "bg-slate-100 text-slate-600" },
};
const UNALLOCATED = "Unallocated";
const SUBTITLE = "text-[12px] font-bold uppercase tracking-wide text-slate-500";

const sum = (values) => values.reduce((total, value) => total + value, 0);
const sumPaise = (entries) => sum(entries.map((entry) => entry.amountPaise));

const Pill = ({ className, children }) => <span className={`flex-shrink-0 rounded-md px-2 py-0.5 text-[12px] font-semibold ${className}`}>{children}</span>;

const Total = ({ label, value }) => (
  <div className="rounded-xl bg-slate-50 px-3 py-2.5">
    <dt className="text-[11.5px] font-medium text-slate-500">{label}</dt>
    <dd className="mt-0.5 text-[16px] font-bold tabular-nums text-slate-800">{formatPaise(value)}</dd>
  </div>
);

// One member's share of an item and the role amounts that make it up. status: absent for a preview
const ShareRow = ({ name, roleName, amountPaise, breakdown = [], quantity, status, date }) => (
  <li className="py-2.5">
    <div className="flex items-start justify-between gap-3 text-[13px]">
      <p className="min-w-0 break-words font-semibold text-slate-800">
        {name}
        {roleName && <span className="font-medium text-slate-500"> · {roleName}</span>}
      </p>
      <p className="flex flex-shrink-0 items-center gap-2 font-bold tabular-nums text-slate-800">
        {formatPaise(amountPaise)}
        {status && <Pill className={ENTRY_STATUS[status]?.className || ""}>{ENTRY_STATUS[status]?.label || status}</Pill>}
      </p>
    </div>
    <ul className="mt-1 flex flex-col gap-0.5 text-[12px] text-slate-500">
      {breakdown.map((part) => (
        <li key={part.roleId}>
          {part.roleName} amount: {formatPaise(part.perUnitPaise)} × {quantity} = {formatPaise(part.amountPaise)}
          {part.compressed && " (passed up: no active member with this role)"}
        </li>
      ))}
      {date && <li>Credited {formatDate(date)}</li>}
    </ul>
  </li>
);

const BonusItem = ({ line, entries, nameOf }) => {
  const state = LINE_STATES[line.state] || { label: line.state, className: "" };
  const shares = line.preview
    ? [
        ...line.preview.awards.map((award) => ({ ...award, key: award.earnerId, name: nameOf(award.earnerId) })),
        ...(line.preview.unallocatedPaise > 0
          ? [{ key: "unallocated", name: UNALLOCATED, amountPaise: line.preview.unallocatedPaise, breakdown: line.preview.unallocatedBreakdown, status: "unallocated" }]
          : []),
      ]
    : entries.map((entry) => ({
        ...entry,
        key: entry._id,
        name: entry.earnerId ? memberName(entry.earner) : UNALLOCATED,
        roleName: entry.role?.name,
        date: entry.earnerId ? entry.createdAt : null,
      }));
  return (
    <li className="rounded-xl border border-slate-200 px-4 py-3">
      <div className="flex items-start justify-between gap-3">
        <p className="min-w-0 break-words text-[13.5px] font-bold text-slate-800">
          {line.name} × {line.quantity}
        </p>
        <Pill className={state.className}>{state.label}</Pill>
      </div>
      {state.hint && <p className="mt-1 text-[12.5px] text-slate-500">{state.hint}</p>}
      {shares.length > 0 && (
        <ul className="mt-1 divide-y divide-slate-100">
          {shares.map(({ key, name, roleName, amountPaise, breakdown, status, date }) => (
            <ShareRow key={key} name={name} roleName={roleName} amountPaise={amountPaise} breakdown={breakdown} quantity={line.quantity} status={status} date={date} />
          ))}
        </ul>
      )}
    </li>
  );
};

/**
 * Admin › Order: the buyer's network hierarchy, the level bonus of each item (who earned what, and how it was made up),
 * manual adjustments, and "Calculate bonus" for items that never got one (e.g. the product's amounts were set after the
 * order). The API skips items that already have a bonus.
 */
const OrderBonusPanel = ({ order }) => {
  const { data, isLoading, isError, isFetching, refetch } = useGetOrderBonus(order._id);
  const calculate = useCalculateOrderBonus();
  const [confirming, setConfirming] = useState(false);
  const [adjusting, setAdjusting] = useState(null);
  const bonus = data?.data;

  if (isLoading || isError || !bonus) {
    return (
      <section className={`${ADMIN_CARD} p-5`}>
        <h2 className="text-[16px] font-bold text-slate-800">Network hierarchy &amp; level bonus</h2>
        {isLoading ? (
          <Loader2 size={22} aria-label="Loading network hierarchy and level bonus" className="mx-auto my-6 animate-spin text-indigo-600" />
        ) : (
          <p className="mt-3 text-[13px] font-semibold text-rose-600">
            Couldn&apos;t load the hierarchy and level bonus.{" "}
            <button type="button" onClick={() => refetch()} disabled={isFetching} className="font-bold text-indigo-600 hover:underline">
              {isFetching ? "Retrying…" : "Try again"}
            </button>
          </p>
        )}
      </section>
    );
  }

  const { inNetwork, buyer, upline, lines, entries, canCalculate } = bonus;
  const adjustments = entries.filter((entry) => entry.kind === "adjustment");
  const awards = entries.filter((entry) => entry.kind !== "adjustment");
  const memberEntries = entries.filter((entry) => entry.earnerId);
  const earnedBy = (userId) => sumPaise(entries.filter((entry) => entry.earnerId === userId));
  const nameOf = (userId) => memberName([buyer, ...upline].find((member) => member?.userId === userId));

  const previews = lines.filter((line) => line.preview).map((line) => line.preview);
  const duePaise = sum(previews.flatMap((preview) => preview.awards.map((award) => award.amountPaise)));
  const allCalculated = lines.length > 0 && lines.every((line) => line.state === "calculated");
  let calculateHint = "Nothing to calculate for this order.";
  if (canCalculate) calculateHint = `${formatPaise(duePaise)} due to members, using today's amounts and upline.`;
  else if (allCalculated) calculateHint = "Every item is already calculated.";
  else if (lines.some((line) => line.state === "no_amounts")) calculateHint = "Set the product's amounts in Level Bonus first, then calculate here.";

  const handleCalculate = () =>
    calculate.mutate(order._id, {
      onSuccess: ({ data: result }) =>
        toast.success(result.calculatedLines > 0 ? `${formatPaise(result.paidPaise)} level bonus credited` : "Nothing to calculate: no changes made"),
      onError: (error) => toast.error(getErrorMessage(error, "Couldn't calculate the level bonus.")),
      onSettled: () => setConfirming(false),
    });

  return (
    <>
      <OrderHierarchyCard inNetwork={inNetwork} buyer={buyer} upline={upline} earnedBy={earnedBy} onAdjust={setAdjusting} />

      <section className={`${ADMIN_CARD} p-5`}>
        <h2 className="flex items-center gap-2 text-[16px] font-bold text-slate-800">
          <Coins size={17} aria-hidden="true" className="text-indigo-600" /> Level bonus
        </h2>

        {!inNetwork && entries.length === 0 ? (
          <p className="mt-2 text-[13px] text-slate-500">No level bonus: only orders from customers in the network pay one.</p>
        ) : (
          <>
            <dl className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
              <Total label="Earned by members" value={sumPaise(memberEntries)} />
              <Total label="Still unpaid" value={sumPaise(memberEntries.filter((entry) => entry.status === "credited"))} />
              <Total label="Paid out" value={sumPaise(memberEntries.filter((entry) => entry.status === "paid"))} />
              <Total label="Company keeps" value={sumPaise(entries.filter((entry) => !entry.earnerId))} />
            </dl>

            <h3 className={`mt-5 ${SUBTITLE}`}>By item</h3>
            <ul className="mt-2 flex flex-col gap-2">
              {lines.map((line) => (
                <BonusItem key={line.itemId} line={line} entries={awards.filter((entry) => entry.orderItemId === line.itemId)} nameOf={nameOf} />
              ))}
            </ul>

            <div className="mt-3 flex flex-col gap-3 rounded-xl bg-slate-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-[12.5px] text-slate-600">{calculateHint}</p>
              <button type="button" onClick={() => setConfirming(true)} disabled={!canCalculate || calculate.isPending} className={ADMIN_PRIMARY_BUTTON}>
                <Calculator size={16} aria-hidden="true" /> Calculate bonus
              </button>
            </div>

            {adjustments.length > 0 && (
              <>
                <h3 className={`mt-5 ${SUBTITLE}`}>Manual adjustments</h3>
                <ul className="mt-1 divide-y divide-slate-100">
                  {adjustments.map((entry) => (
                    <li key={entry._id} className="flex items-start justify-between gap-3 py-2.5 text-[13px]">
                      <span className="min-w-0">
                        <span className="block font-semibold text-slate-800">{memberName(entry.earner)}</span>
                        <span className="block break-words text-[12px] text-slate-500">
                          {formatDate(entry.createdAt)}
                          {entry.createdBy && ` · by ${entry.createdBy}`} · {entry.note}
                        </span>
                      </span>
                      <span className={`flex flex-shrink-0 items-center gap-2 font-bold tabular-nums ${entry.amountPaise < 0 ? "text-rose-600" : "text-slate-800"}`}>
                        {formatPaise(entry.amountPaise)}
                        <Pill className={ENTRY_STATUS[entry.status]?.className || ""}>{ENTRY_STATUS[entry.status]?.label}</Pill>
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </>
        )}
      </section>

      <ConfirmDialog
        open={confirming}
        tone="primary"
        icon={Calculator}
        title={`Credit ${formatPaise(duePaise)} level bonus?`}
        description={`This uses today's bonus amounts and upline, and can't be undone. Items already calculated are skipped.${
          adjustments.length > 0 ? " This order already has manual adjustments: check they don't cover the same bonus." : ""
        }`}
        confirmLabel="Calculate bonus"
        isPending={calculate.isPending}
        onConfirm={handleCalculate}
        onCancel={() => setConfirming(false)}
      />
      <AdjustBonusModal member={adjusting} order={order} onClose={() => setAdjusting(null)} />
    </>
  );
};

export default OrderBonusPanel;
