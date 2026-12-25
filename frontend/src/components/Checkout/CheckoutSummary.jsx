import { useId } from "react";
import { Link } from "react-router-dom";
import { Leaf, Loader2, Lock, ShieldCheck, Truck } from "lucide-react";
import { FRONTEND_ROUTES } from "../../constants/frontendRoutes";
import { BRAND_GRADIENT, FOCUS_RING } from "../../constants/customerTheme";
import { formatPrice, itemMeta, productTitle } from "../../utils/product";
import { formatPaise } from "../../utils/wallet";
import { freeShippingHint } from "../../utils/checkout";
import { FreeShippingText } from "../Cart/FreeShippingBar";
import ReferralCodeBox from "./ReferralCodeBox";

const TRUST_POINTS = [
  { icon: ShieldCheck, label: "Secure Checkout" },
  { icon: Leaf, label: "100% Organic Cotton" },
];

const Row = ({ label, valueClassName = "text-ink", children }) => (
  <div className="flex items-center justify-between gap-4 text-[14px]">
    <dt className="text-ink-soft">{label}</dt>
    <dd className={`font-semibold ${valueClassName}`}>{children}</dd>
  </div>
);

const ItemRow = ({ item }) => {
  const meta = itemMeta(item);
  return (
    <li className="flex gap-3">
      <span className="relative flex h-14 w-14 flex-shrink-0 items-center justify-center overflow-hidden rounded-xl border border-line bg-brand-50">
        {item.image ? (
          <img src={item.image} alt="" loading="lazy" className="h-full w-full object-contain p-1" />
        ) : (
          <Leaf size={20} aria-hidden="true" className="text-brand-300" />
        )}
        <span className="absolute right-0 top-0 flex h-5 min-w-5 items-center justify-center rounded-bl-lg bg-plum-800 px-1 text-[10.5px] font-bold text-white">
          {item.quantity}
        </span>
      </span>
      <div className="min-w-0 flex-1">
        <p className="line-clamp-2 text-[13.5px] font-semibold leading-snug text-ink">{productTitle(item.name, item.variantName)}</p>
        {meta && <p className="mt-0.5 text-[12px] text-ink-soft">{meta}</p>}
        <p className="mt-0.5 text-[12px] text-ink-soft">
          {item.quantity} × {formatPrice(item.price)}
        </p>
      </div>
      <p className="flex-shrink-0 text-[13.5px] font-bold text-ink">{formatPrice(item.lineTotal)}</p>
    </li>
  );
};

/**
 * Right column: items, referral code (for customers never referred), totals (from checkoutTotals) and Place Order.
 * The button shows from lg up; on phones the sticky bottom bar has it. `blockedReason` says what's still missing.
 */
const CheckoutSummary = ({ items, totals, split, canPlaceOrder, isPlacing, onPlaceOrder, blockedReason, buttonLabel, busyLabel }) => {
  const headingId = useId();
  const shippingHint = freeShippingHint(totals);

  return (
    <section
      aria-labelledby={headingId}
      className="rounded-card border border-line bg-white p-4 shadow-card sm:p-6"
    >
      <div className="flex items-center justify-between gap-3">
        <h2 id={headingId} className="text-[17px] font-display font-medium text-ink">
          Order Summary
        </h2>
        <Link
          to={FRONTEND_ROUTES.CART}
          className={`inline-flex min-h-10 items-center rounded-btn px-2 text-[13px] font-semibold text-brand-600 hover:text-brand-700 ${FOCUS_RING}`}
        >
          Edit cart
        </Link>
      </div>

      <ul className="mt-3 flex max-h-72 flex-col gap-4 overflow-y-auto pr-1">
        {items.map((item) => (
          <ItemRow key={item.itemId} item={item} />
        ))}
      </ul>

      {shippingHint ? (
        <p className="mt-4 flex items-start gap-2 rounded-xl border border-line bg-brand-50 px-3.5 py-3 text-[12.5px] font-medium leading-relaxed text-ink">
          <Truck size={17} aria-hidden="true" className="mt-0.5 flex-shrink-0 text-brand-600" />
          <FreeShippingText shippingFee={totals.shippingFee} hint={shippingHint} />
        </p>
      ) : (
        <p className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-100 bg-emerald-50 px-3.5 py-3 text-[12.5px] font-semibold text-emerald-700">
          <Truck size={17} aria-hidden="true" className="flex-shrink-0" />
          This order ships free.
        </p>
      )}

      <ReferralCodeBox />

      <dl className="mt-5 flex flex-col gap-3 border-t border-line pt-4">
        <Row label={`Subtotal (${totals.itemCount} ${totals.itemCount === 1 ? "item" : "items"})`}>{formatPrice(totals.subtotal)}</Row>
        {totals.discount > 0 && (
          <Row label="Discount" valueClassName="text-emerald-600">
            − {formatPrice(totals.discount)}
          </Row>
        )}
        <Row label="Delivery charge" valueClassName={totals.shipping === 0 ? "text-emerald-600" : "text-ink"}>
          {totals.shipping === 0 ? "FREE" : formatPrice(totals.shipping)}
        </Row>
      </dl>

      <div className="mt-4 flex items-baseline justify-between gap-4 border-t border-line pt-4">
        <span className="text-[15px] font-bold text-ink">Total Amount</span>
        <span className="text-[22px] font-bold text-ink">{formatPrice(totals.total)}</span>
      </div>

      {split?.walletPaise > 0 && (
        <dl className="mt-3 flex flex-col gap-2 rounded-xl bg-brand-50 px-3.5 py-3">
          <Row label="Paid from wallet" valueClassName="text-emerald-600">
            − {formatPaise(split.walletPaise)}
          </Row>
          {split.onlinePaise > 0 && <Row label="Pay online">{formatPaise(split.onlinePaise)}</Row>}
        </dl>
      )}

      <div className="hidden lg:block">
        <PlaceOrderButton
          canPlaceOrder={canPlaceOrder}
          isPlacing={isPlacing}
          onPlaceOrder={onPlaceOrder}
          label={buttonLabel}
          busyLabel={busyLabel}
          className="mt-5 w-full"
        />
        {blockedReason && <p className="mt-2 text-center text-[12px] text-ink-soft">{blockedReason}</p>}
      </div>

      <ul className="mt-5 grid grid-cols-2 gap-2 border-t border-line pt-4">
        {TRUST_POINTS.map(({ icon: Icon, label }) => (
          <li key={label} className="flex flex-col items-center gap-1.5 text-center text-[11px] font-semibold leading-tight text-ink-soft">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-50 text-brand-600">
              <Icon size={17} aria-hidden="true" />
            </span>
            {label}
          </li>
        ))}
      </ul>
    </section>
  );
};

export const PlaceOrderButton = ({ canPlaceOrder, isPlacing, onPlaceOrder, label = "Place Order", busyLabel = "Placing order…", className = "" }) => (
  <button
    type="button"
    onClick={onPlaceOrder}
    disabled={!canPlaceOrder || isPlacing}
    className={`inline-flex h-13 items-center justify-center gap-2 rounded-btn px-6 text-base font-semibold text-white ${BRAND_GRADIENT} shadow-glow hover:opacity-95 hover:shadow-glow-iris active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none transition-all duration-200 ${FOCUS_RING} ${className}`}
  >
    {isPlacing ? <Loader2 size={18} aria-hidden="true" className="animate-spin" /> : <Lock size={16} aria-hidden="true" />}
    {isPlacing ? busyLabel : label}
  </button>
);

export default CheckoutSummary;
