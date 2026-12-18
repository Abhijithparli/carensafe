import { Truck } from "lucide-react";
import { CONTAINER } from "../../constants/customerTheme";

// The free-delivery offer, worded like the company website. Must match Admin › Settings › Shipping
// ("Free from quantity" = 3) and utils/shipping.js in the API (a combo pack always ships free).
const DeliveryOfferStrip = () => (
  <div className="border-b border-pink-100/70 bg-[#fff8f6]">
    <p className={`${CONTAINER} flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 py-2.5 text-center text-[13px] leading-snug`}>
      <Truck size={16} aria-hidden="true" className="flex-shrink-0 text-[#d6008a]" />
      <span className="font-bold text-[#1e1a3a]">Free delivery on any 3 packs!</span>
      <span className="text-slate-500">Always enjoy FREE delivery on our 40-Pack Combo and Razor + Combo orders!</span>
    </p>
  </div>
);

export default DeliveryOfferStrip;
