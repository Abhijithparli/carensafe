import { Fragment } from "react";
import { Check, Clock, PackageCheck, RotateCcw, X } from "lucide-react";
import { ORDER_STATUS_LABELS, TRACKING_STEPS, formatShortDate } from "../../utils/order";

// How far along the happy path each order status is (index into TRACKING_STEPS)
const STEP_INDEX = {
  pending_payment: -1,
  pending: 0,
  confirmed: 1,
  shipped: 2,
  out_for_delivery: 3,
  delivered: 4,
  return_requested: 4,
  returned: 4,
  partially_returned: 4,
};

// End states after (or instead of) delivery; full class strings
const END_STATES = {
  pending_payment: { label: "Awaiting payment", icon: Clock, dot: "bg-amber-500 text-white", text: "text-amber-700" },
  cancelled: { label: "Cancelled", icon: X, dot: "bg-rose-500 text-white", text: "text-rose-600" },
  payment_failed: { label: "Payment failed", icon: X, dot: "bg-rose-500 text-white", text: "text-rose-600" },
  payment_expired: { label: "Payment expired", icon: X, dot: "bg-rose-500 text-white", text: "text-rose-600" },
  return_requested: { label: "Return requested", icon: RotateCcw, dot: "bg-amber-500 text-white", text: "text-amber-700" },
  returned: { label: "Returned", icon: PackageCheck, dot: "bg-slate-600 text-white", text: "text-ink" },
  partially_returned: { label: "Partially returned", icon: PackageCheck, dot: "bg-slate-600 text-white", text: "text-ink" },
};

// Latest time the history reached `status`
const reachedAt = (history, status) =>
  [...history].reverse().find((entry) => entry.status === status)?.at;

const Dot = ({ done, current, children, className }) => (
  <span
    className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full text-[12px] font-bold ${
      className || (done ? "bg-brand-500 text-white" : current ? "border-2 border-brand-500 bg-white text-brand-600" : "border border-line bg-white text-ink-faint")
    }`}
  >
    {children}
  </span>
);

const Connector = ({ filled }) => (
  <span
    aria-hidden="true"
    className={`ml-[15px] h-6 w-0.5 rounded-full md:ml-0 md:h-0.5 md:w-auto md:flex-1 md:self-start md:mt-[15px] ${filled ? "bg-brand-500" : "bg-slate-200"}`}
  />
);

/**
 * Order placed → Confirmed → Shipped → Out for delivery → Delivered, filled up to the order's status with the dates from its
 * history. Cancelled / returned orders end in a rose / amber / slate step. Vertical on phones, horizontal from md.
 */
const TrackingStepper = ({ order }) => {
  const history = order.statusHistory || [];
  // Closed orders show how far they got (an unpaid one never got past the start)
  const isCancelled = ["cancelled", "payment_failed", "payment_expired"].includes(order.orderStatus);
  // A cancelled (or partly cancelled) order shows how far it got before the cancellation
  const reached = isCancelled || order.orderStatus === "partially_cancelled"
    ? TRACKING_STEPS.reduce((last, step, index) => (reachedAt(history, step) ? index : last), 0)
    : STEP_INDEX[order.orderStatus] ?? 0;
  const end = END_STATES[order.orderStatus];
  // "Partially returned" etc. read better after Delivered; cancelled replaces the steps not reached
  const neverPlaced = !reachedAt(history, "pending") && !reachedAt(history, "confirmed");
  const steps = isCancelled ? (neverPlaced ? [] : TRACKING_STEPS.slice(0, reached + 1)) : TRACKING_STEPS;

  return (
    <ol aria-label="Order progress" className="flex flex-col md:flex-row md:items-start">
      {steps.map((step, index) => {
        const done = index <= reached;
        const isCurrent = index === reached && !end;
        const at = step === "pending" ? order.createdAt : reachedAt(history, step);
        return (
          <Fragment key={step}>
            {index > 0 && <Connector filled={done} />}
            <li
              aria-current={isCurrent ? "step" : undefined}
              className="flex items-center gap-3 md:w-24 md:flex-shrink-0 md:flex-col md:gap-1.5 md:text-center"
            >
              <Dot done={done} current={isCurrent}>
                {done ? <Check size={15} strokeWidth={3} aria-hidden="true" /> : index + 1}
              </Dot>
              <span className="min-w-0">
                <span className={`block text-[13px] font-bold ${done ? "text-ink" : "text-ink-faint"}`}>
                  {ORDER_STATUS_LABELS[step]}
                </span>
                {done && at && <span className="block text-[11.5px] text-ink-soft">{formatShortDate(at)}</span>}
                {!done && <span className="sr-only">Not yet</span>}
              </span>
            </li>
          </Fragment>
        );
      })}
      {end && (
        <>
          {steps.length > 0 && <Connector filled />}
          <li aria-current="step" className="flex items-center gap-3 md:w-24 md:flex-shrink-0 md:flex-col md:gap-1.5 md:text-center">
            <Dot className={end.dot}>
              <end.icon size={15} strokeWidth={2.5} aria-hidden="true" />
            </Dot>
            <span className="min-w-0">
              <span className={`block text-[13px] font-bold ${end.text}`}>{end.label}</span>
              {reachedAt(history, order.orderStatus) && (
                <span className="block text-[11.5px] text-ink-soft">{formatShortDate(reachedAt(history, order.orderStatus))}</span>
              )}
            </span>
          </li>
        </>
      )}
    </ol>
  );
};

export default TrackingStepper;
