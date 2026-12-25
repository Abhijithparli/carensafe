import { Truck } from "lucide-react";
import { useShippingOffer } from "../../hooks/Store/StoreHooks";
import { offerHeadline } from "../../utils/shippingOffer";

/**
 * The free-delivery offer on the Shop and Cart pages, built from the live shipping settings so it always matches what
 * the cart charges. Combo packs always ship free (razors in the same order ride along), whatever the settings.
 */
const DeliveryOfferStrip = ({ className = "" }) => {
  const { data, isLoading } = useShippingOffer();
  const offer = data?.data;
  const headline = offer ? offerHeadline(offer) : null;
  const everyOrderFree = offer && !(offer.shippingFee > 0);

  return (
    <p
      aria-busy={isLoading}
      className={`flex flex-wrap items-center gap-x-2 gap-y-1 rounded-2xl border border-plum-800/7 bg-white px-4 py-3 text-[0.8125rem] text-ink-soft ${className}`}
    >
      <Truck aria-hidden="true" className="h-4 w-4 shrink-0 text-brand-500" />
      {isLoading ? (
        <span aria-hidden="true" className="h-3.5 w-64 max-w-[70%] animate-pulse rounded-full bg-brand-100" />
      ) : (
        <>
          {headline && <span className="font-semibold text-ink">{headline}</span>}
          {!everyOrderFree && <span>Combo packs always ship free, and so do razors ordered with them.</span>}
        </>
      )}
    </p>
  );
};

export default DeliveryOfferStrip;
