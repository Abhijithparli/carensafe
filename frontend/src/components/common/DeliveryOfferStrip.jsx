import { Truck } from "lucide-react";
import { CONTAINER } from "../../constants/customerTheme";
import { useShippingOffer } from "../../hooks/Store/StoreHooks";
import { formatPrice } from "../../utils/product";

const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;

// The headline for Admin › Settings › Shipping (same rules as utils/shipping.js in the API: only pads count, either rule
// met is enough); null when there's no free-delivery rule to advertise
const headlineFor = ({ shippingFee, freeShippingMinQty, freeShippingMinAmount }) => {
  if (!(shippingFee > 0)) return "Free delivery on every order!";
  const rules = [
    freeShippingMinQty && `${plural(freeShippingMinQty, "pack")} of pads or more`,
    freeShippingMinAmount && `pad orders of ${formatPrice(freeShippingMinAmount)} or more`,
  ].filter(Boolean);
  return rules.length ? `Free delivery on ${rules.join(" or ")}!` : null;
};

/**
 * The free-delivery offer on the Shop and Cart pages, built from the live shipping settings so it always matches what
 * the cart charges. Combo packs always ship free (razors in the same order ride along), whatever the settings.
 */
const DeliveryOfferStrip = () => {
  const { data, isLoading } = useShippingOffer();
  const offer = data?.data;
  const headline = offer ? headlineFor(offer) : null;
  const everyOrderFree = offer && !(offer.shippingFee > 0);

  return (
    <div className="border-b border-pink-100/70 bg-[#fff8f6]">
      <p
        aria-busy={isLoading}
        className={`${CONTAINER} flex min-h-[42px] flex-wrap items-center justify-center gap-x-2 gap-y-0.5 py-2.5 text-center text-[13px] leading-snug`}
      >
        <Truck size={16} aria-hidden="true" className="flex-shrink-0 text-[#d6008a]" />
        {isLoading ? (
          <span aria-hidden="true" className="h-3.5 w-64 max-w-[70%] animate-pulse rounded-full bg-pink-100" />
        ) : (
          <>
            {headline && <span className="font-bold text-[#1e1a3a]">{headline}</span>}
            {!everyOrderFree && (
              <span className={headline ? "text-slate-500" : "font-bold text-[#1e1a3a]"}>
                Combo packs always ship free, and so do razors ordered with them.
              </span>
            )}
          </>
        )}
      </p>
    </div>
  );
};

export default DeliveryOfferStrip;
