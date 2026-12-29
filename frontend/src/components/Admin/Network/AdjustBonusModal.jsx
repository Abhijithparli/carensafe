import { useState } from "react";
import toast from "react-hot-toast";
import { Loader2, Minus, Plus } from "lucide-react";
import Modal from "../../common/Modal";
import { useAdjustBonus } from "../../../hooks/Admin/BonusHooks";
import { getErrorMessage } from "../../../utils/errorMessage";
import { formatPaise } from "../../../utils/wallet";
import { newCheckoutKey } from "../../../utils/checkout";
import { ADMIN_INPUT, ADMIN_LABEL, ADMIN_PRIMARY_BUTTON, ADMIN_SECONDARY_BUTTON } from "../Orders/adminOrderStyles";
import { memberName } from "./networkStyles";

const DIRECTIONS = [
  { value: "add", label: "Add", icon: Plus },
  { value: "deduct", label: "Deduct", icon: Minus },
];

const AdjustBonusForm = ({ member, order, adjust, onClose }) => {
  const [direction, setDirection] = useState("add");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  // One per opened form: a double click or a retry is recorded once
  const [requestId] = useState(newCheckoutKey);

  const handleSubmit = (e) => {
    e.preventDefault();
    adjust.mutate(
      { userId: member.userId, direction, amount: Number(amount), note: note.trim(), requestId, ...(order && { orderId: order._id }) },
      {
        onSuccess: ({ data }) => {
          if (data.alreadyApplied) toast.success("This adjustment was already recorded.");
          else toast.success(`${direction === "add" ? "Added" : "Deducted"} ${formatPaise(Math.abs(data.amountPaise))}. ${memberName(member)} is now owed ${formatPaise(data.owedPaise)}.`);
          onClose();
        },
        onError: (error) => toast.error(getErrorMessage(error, "Couldn't record this adjustment.")),
      }
    );
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <fieldset>
        <legend className={ADMIN_LABEL}>Type</legend>
        <div className="mt-1.5 grid grid-cols-2 gap-2">
          {DIRECTIONS.map(({ value, label, icon: Icon }) => (
            <label
              key={value}
              className={`flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border text-[14px] font-semibold transition-colors focus-within:ring-4 focus-within:ring-indigo-500/20 ${
                direction === value ? "border-indigo-500 bg-indigo-50 text-indigo-700" : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              <input type="radio" name="direction" value={value} checked={direction === value} onChange={() => setDirection(value)} className="sr-only" />
              <Icon size={15} aria-hidden="true" /> {label}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="flex flex-col gap-1.5">
        <span className={ADMIN_LABEL}>Amount (₹)</span>
        <input
          type="number"
          inputMode="decimal"
          min="0.01"
          max="100000"
          step="0.01"
          required
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className={ADMIN_INPUT}
        />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className={ADMIN_LABEL}>Reason</span>
        <input
          required
          minLength={3}
          maxLength={200}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="e.g. Bonus missed on an earlier order"
          className={ADMIN_INPUT}
        />
        <span className="text-[12px] text-slate-500">The member sees this reason in their earnings and wallet.</span>
      </label>
      <p className="rounded-xl bg-slate-50 px-4 py-3 text-[12.5px] text-slate-600">
        This is saved as a new entry and can&apos;t be edited or deleted. To correct a mistake, add another adjustment. You can deduct at most what the member is
        owed now.
      </p>
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button type="button" onClick={onClose} disabled={adjust.isPending} className={ADMIN_SECONDARY_BUTTON}>
          Cancel
        </button>
        <button type="submit" disabled={adjust.isPending} className={ADMIN_PRIMARY_BUTTON}>
          {adjust.isPending && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
          Save adjustment
        </button>
      </div>
    </form>
  );
};

/**
 * Adds to or deducts from the level bonus a member is owed, always as a new ledger entry.
 * member: { userId, firstName, lastName }, null = closed; order ({ _id, orderNumber }): the order it corrects, optional.
 */
const AdjustBonusModal = ({ member, order, onClose }) => {
  const adjust = useAdjustBonus();
  return (
    <Modal
      open={Boolean(member)}
      title="Adjust bonus"
      description={member ? `${memberName(member)}${order ? ` · order ${order.orderNumber}` : ""}` : ""}
      onClose={adjust.isPending ? () => {} : onClose}
    >
      {member && <AdjustBonusForm member={member} order={order} adjust={adjust} onClose={onClose} />}
    </Modal>
  );
};

export default AdjustBonusModal;
