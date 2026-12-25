import { useId, useState } from "react";
import { Loader2, PackageSearch, Search } from "lucide-react";
import Breadcrumb from "../../components/Layout/Breadcrumb";
import StorePage from "../../components/Layout/StorePage";
import OrderCard from "../../components/Order/OrderCard";
import SectionError from "../../components/Home/SectionError";
import { useFindMyOrder } from "../../hooks/Order/OrderHooks";
import { FRONTEND_ROUTES } from "../../constants/frontendRoutes";
import TextLink from "../../components/common/TextLink";
import { BTN_GRADIENT, BTN_MD, CONTAINER, INPUT_BASE } from "../../constants/customerTheme";
import { usePageTitle } from "../../hooks/common/usePageTitle";

const ORDER_NUMBER = /^CNS-\d{8}-\d{4}$/;
// People paste "#cns-…" from the email or type the number without CNS
const normalize = (value) => {
  const text = value.trim().toUpperCase().replace(/^#/, "");
  return /^\d{8}-\d{4}$/.test(text) ? `CNS-${text}` : text;
};

// Track My Order (login required): an order number → its status and a link to the full tracking page
const TrackOrderPage = () => {
  const inputId = useId();
  const [value, setValue] = useState("");
  const [formatError, setFormatError] = useState(false);
  const search = useFindMyOrder();
  usePageTitle("Track My Order");

  const handleSubmit = (e) => {
    e.preventDefault();
    const orderNumber = normalize(value);
    const isValid = ORDER_NUMBER.test(orderNumber);
    setFormatError(!isValid);
    if (isValid) search.mutate(orderNumber);
    else search.reset();
  };

  return (
    <StorePage>
      <div className={`${CONTAINER} min-h-[50vh] py-10`}>
        <Breadcrumb items={[{ label: "Track Order" }]} />
        <h1 className="mt-4 font-display text-3xl text-ink">Track My Order</h1>
        <p className="mt-2 text-ink-soft">Enter your order number to see the latest status.</p>
        <form onSubmit={handleSubmit} noValidate className="mt-6 flex max-w-lg gap-3">
          <div className="relative min-w-0 flex-1">
            <label htmlFor={inputId} className="sr-only">
              Order number
            </label>
            <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" />
            <input
              id={inputId}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="e.g. CNS-20261004-4821"
              autoComplete="off"
              autoCapitalize="characters"
              aria-invalid={formatError}
              aria-describedby={formatError ? `${inputId}-error` : undefined}
              className={`${INPUT_BASE} h-11 pl-9 ${formatError ? "border-rose-400" : "border-line"}`}
            />
          </div>
          <button type="submit" disabled={search.isPending} className={`${BTN_GRADIENT} ${BTN_MD}`}>
            {search.isPending && <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />}
            Track
          </button>
        </form>
        {formatError && (
          <p id={`${inputId}-error`} role="alert" className="mt-2 text-sm font-semibold text-rose-600">
            Order numbers look like CNS-20261004-4821. You’ll find yours in the confirmation email.
          </p>
        )}

        <div aria-live="polite" className="mt-8 max-w-2xl">
          {search.isError && (
            <SectionError message="We couldn't look up your order." onRetry={() => search.mutate(search.variables)} isRetrying={search.isPending} />
          )}
          {search.isSuccess && search.data && <OrderCard order={search.data} />}
          {search.isSuccess && !search.data && (
            <div className="flex items-start gap-4 rounded-card border border-line bg-white p-6">
              <PackageSearch aria-hidden="true" className="mt-0.5 h-6 w-6 shrink-0 text-brand-500" />
              <div>
                <p className="font-semibold text-ink">We couldn’t find {search.variables} in your account</p>
                <p className="mt-1 text-sm text-ink-soft">Check the number, or make sure you’re logged in with the account you ordered from.</p>
              </div>
            </div>
          )}
        </div>
        <TextLink to={FRONTEND_ROUTES.ORDERS} className="mt-8">
          See all my orders
        </TextLink>
      </div>
    </StorePage>
  );
};

export default TrackOrderPage;
