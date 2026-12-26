import toast from "react-hot-toast";
import { Check, Loader2 } from "lucide-react";
import { useSetAdminOrderOrdered } from "../../../hooks/Admin/OrderHooks";
import { getErrorMessage } from "../../../utils/errorMessage";
import { formatDateTime, formatShortDate } from "../../../utils/order";

// Same as NOT_ORDERABLE_STATUSES in config/orders.js (backend): nothing to order for these
const NOT_ORDERABLE = ["pending_payment", "payment_failed", "payment_expired", "cancelled"];

/** The admin's own tick "ordered" of an order, with the day it was ticked. Customers never see it. */
const OrderedCheck = ({ order, showLabel = false, className = "" }) => {
  const save = useSetAdminOrderOrdered();
  // The new tick shows at once, while it is being saved
  const isOrdered = save.isPending ? save.variables.ordered : Boolean(order.orderedAt);

  if (!order.orderedAt && NOT_ORDERABLE.includes(order.orderStatus)) {
    return showLabel ? null : (
      <span className="grid h-10 w-6 place-items-center text-slate-300">
        <span aria-hidden="true">–</span>
        <span className="sr-only">Nothing to order</span>
      </span>
    );
  }

  const handleChange = (event) => {
    const ordered = event.target.checked;
    save.mutate(
      { id: order._id, ordered },
      {
        onSuccess: () => toast.success(`${order.orderNumber} ${ordered ? "marked as ordered" : "is back to order"}`),
        onError: (error) => toast.error(getErrorMessage(error, "Couldn't save the tick. Please try again.")),
      }
    );
  };

  return (
    <label className={`inline-flex min-h-10 cursor-pointer items-center gap-2.5 ${className}`}>
      <span className="relative grid h-6 w-6 shrink-0 place-items-center">
        <input
          type="checkbox"
          checked={isOrdered}
          disabled={save.isPending}
          onChange={handleChange}
          aria-label={`${order.orderNumber} ordered`}
          className="peer absolute inset-0 cursor-pointer appearance-none rounded-lg border-2 border-slate-300 bg-white transition-colors checked:border-emerald-600 checked:bg-emerald-600 hover:border-emerald-500 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/25"
        />
        {save.isPending ? (
          <Loader2 size={14} aria-hidden="true" className={`pointer-events-none relative animate-spin ${isOrdered ? "text-white" : "text-slate-400"}`} />
        ) : (
          isOrdered && <Check size={15} strokeWidth={3} aria-hidden="true" className="pointer-events-none relative text-white" />
        )}
      </span>
      {showLabel ? (
        <span className="text-[13.5px] font-semibold text-slate-700">{order.orderedAt ? `Ordered ${formatDateTime(order.orderedAt)}` : "Mark as ordered"}</span>
      ) : (
        order.orderedAt && <span className="whitespace-nowrap text-[12px] text-slate-500">{formatShortDate(order.orderedAt)}</span>
      )}
    </label>
  );
};

export default OrderedCheck;
