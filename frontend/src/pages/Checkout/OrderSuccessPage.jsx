import { useId, useLayoutEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { LazyMotion, MotionConfig, domAnimation, m } from "framer-motion";
import { Check, Loader2, MapPin, Package, Wallet } from "lucide-react";
import Aurora from "../../components/Layout/Aurora";
import Header from "../../components/Layout/Header";
import Footer from "../../components/Layout/Footer";
import SectionError from "../../components/Home/SectionError";
import { useGetMyOrder } from "../../hooks/Order/OrderHooks";
import { FRONTEND_ROUTES, orderDetailPath } from "../../constants/frontendRoutes";
import { BRAND_GRADIENT, CONTAINER, FOCUS_RING, PAGE_BACKGROUND } from "../../constants/customerTheme";
import { formatPrice } from "../../utils/product";
import { formatAddress } from "../../utils/address";
import { paymentMethodSummary } from "../../utils/order";
import { formatPaise } from "../../utils/wallet";
import { usePageTitle } from "../../hooks/common/usePageTitle";

const SummaryRow = ({ label, valueClassName = "text-ink", children }) => (
  <div className="flex justify-between gap-4">
    <dt className="text-ink-soft">{label}</dt>
    <dd className={`font-semibold ${valueClassName}`}>{children}</dd>
  </div>
);

// Confirmation for a placed order (loaded from the API, so refreshing the page keeps working)
const OrderSuccessPage = () => {
  const { id } = useParams();
  const headingId = useId();
  const { data, isLoading, isError, isFetching, refetch } = useGetMyOrder(id);
  const order = data?.data;

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  usePageTitle("Order Placed");

  let content;
  if (isLoading) {
    content = (
      <div className="flex justify-center py-24">
        <Loader2 size={32} aria-label="Loading your order" className="animate-spin text-brand-600" />
      </div>
    );
  } else if (isError || !order) {
    content = <SectionError message="We couldn't load your order." onRetry={refetch} isRetrying={isFetching} />;
  } else {
    const { pricing } = order;
    content = (
      <m.section
        aria-labelledby={headingId}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
        className="mx-auto flex max-w-[640px] flex-col items-center text-center"
      >
        <m.span
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 18, delay: 0.1 }}
          className="flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50 ring-8 ring-emerald-50/60"
        >
          <m.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 320, damping: 16, delay: 0.3 }}
            className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500 text-white"
          >
            <Check size={30} strokeWidth={3} aria-hidden="true" />
          </m.span>
        </m.span>

        <h1 id={headingId} className="mt-6 text-[28px] font-display leading-tight text-ink sm:text-[34px]">
          Order <span className="text-brand-500">placed</span>
        </h1>
        <p className="mt-2 text-[14px] text-ink-soft">
          {order.orderStatus === "pending_payment"
            ? "We're waiting for your payment to be confirmed."
            : "Thank you! We'll let you know when it ships."}
        </p>
        <p className="mt-3 break-all rounded-full bg-brand-50 px-4 py-1.5 text-[13px] font-bold text-brand-600">{order.orderNumber}</p>

        <div className="mt-8 w-full rounded-card surface p-4 text-left sm:p-6">
          <h2 className="flex items-center gap-2 text-[16px] font-semibold text-ink">
            <Package size={18} aria-hidden="true" className="text-brand-600" />
            Order summary
          </h2>
          <ul className="mt-3 flex flex-col gap-2.5">
            {order.items.map((item) => (
              <li key={item._id} className="flex justify-between gap-4 text-[13.5px]">
                <span className="min-w-0 text-ink-soft">
                  {item.name} <span className="text-ink-faint">× {item.quantity}</span>
                </span>
                <span className="flex-shrink-0 font-semibold text-ink">{formatPrice(item.lineTotal)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-4 flex flex-col gap-2 border-t border-line pt-4 text-[13.5px]">
            <SummaryRow label="Subtotal">{formatPrice(pricing.subtotal)}</SummaryRow>
            <SummaryRow label="Discount">{formatPrice(pricing.discount)}</SummaryRow>
            <SummaryRow label="Shipping" valueClassName={pricing.shipping === 0 ? "text-emerald-600" : "text-ink"}>
              {pricing.shipping === 0 ? "FREE" : formatPrice(pricing.shipping)}
            </SummaryRow>
            <div className="flex justify-between gap-4 border-t border-line pt-3 text-[15px]">
              <dt className="font-bold text-ink">Total</dt>
              <dd className="font-bold text-ink">{formatPrice(pricing.total)}</dd>
            </div>
          </dl>
          <div className="mt-4 grid gap-3 border-t border-line pt-4 text-[13px] sm:grid-cols-2">
            <p className="flex items-start gap-2 text-ink-soft">
              <MapPin size={15} aria-hidden="true" className="mt-0.5 flex-shrink-0 text-brand-600" />
              <span className="min-w-0 break-words">
                <span className="block font-bold text-ink">{order.shippingAddress.fullName}</span>
                {formatAddress(order.shippingAddress)}
              </span>
            </p>
            <p className="flex items-start gap-2 text-ink-soft">
              <Wallet size={15} aria-hidden="true" className="mt-0.5 flex-shrink-0 text-brand-600" />
              <span>
                <span className="block font-bold text-ink">Payment</span>
                {paymentMethodSummary(order, formatPaise)} ·{" "}
                {order.paymentMethod === "cod" ? `${formatPrice(pricing.total)} on delivery` : order.paymentStatus === "paid" ? "Paid" : "Awaiting payment"}
              </span>
            </p>
          </div>
        </div>

        <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <Link
            to={FRONTEND_ROUTES.SHOP}
            className={`inline-flex h-13 items-center justify-center rounded-btn px-7 text-base font-semibold text-white ${BRAND_GRADIENT} hover:opacity-95 transition-all ${FOCUS_RING}`}
          >
            Continue Shopping
          </Link>
          <Link
            to={orderDetailPath(order._id)}
            className={`inline-flex h-13 items-center justify-center rounded-btn border border-line bg-white px-7 text-base font-semibold text-ink hover:border-brand-200 hover:bg-cream transition-colors ${FOCUS_RING}`}
          >
            View Order
          </Link>
        </div>
      </m.section>
    );
  }

  return (
    <div className={`relative isolate min-h-screen flex flex-col font-sans ${PAGE_BACKGROUND}`}>
      <Aurora />
      <Header />
      <LazyMotion features={domAnimation} strict>
        <MotionConfig reducedMotion="user">
          <main className={`flex-1 ${CONTAINER} py-10 sm:py-14`}>{content}</main>
        </MotionConfig>
      </LazyMotion>
      <Footer />
    </div>
  );
};

export default OrderSuccessPage;
