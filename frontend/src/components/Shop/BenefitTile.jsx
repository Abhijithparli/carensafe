import { Landmark, Lock, Truck } from "lucide-react";
import ContentIcon from "../common/ContentIcon";
import { useShippingOfferData } from "../../hooks/Store/StoreHooks";
import { formatPrice } from "../../utils/product";
import { offerSentence } from "../../utils/shippingOffer";

const LAYERS = Array.from({ length: 9 }, (_, index) => index + 1);

// "Same nine layers": the real layers, top sheet first. The slim strip hangs lower, or the top sheet would hide it.
const LayerStack = () => (
  <div className="mx-auto w-full max-w-[21rem]">
    {LAYERS.map((layer) => (
      <img
        key={layer}
        src={`/brand/art/layer-${layer}.webp`}
        alt=""
        width="960"
        height="241"
        loading="lazy"
        style={{ zIndex: LAYERS.length - layer }}
        className="relative -mt-[20%] block h-auto w-full drop-shadow-[0_3px_3px_rgba(42,22,87,0.14)] first:mt-0 nth-2:-mt-[14.5%] nth-3:-mt-[21%]"
      />
    ))}
  </div>
);

// Air moving past the pad, on the side of the top sheet and on the side of the back sheet
const Breeze = ({ className }) => (
  <svg viewBox="0 0 300 44" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" className={`w-full text-white ${className}`}>
    <path d="M12 30c30-22 56-22 86 0s56 22 86 0 56-22 86 0" />
    <path d="M70 10c18-9 34-9 52 0s34 9 52 0" />
  </svg>
);

const AiryPad = () => (
  <div className="mx-auto w-full max-w-[21rem]">
    <Breeze />
    <img
      src="/brand/art/pad-closed-wide.webp"
      alt=""
      width="1887"
      height="687"
      loading="lazy"
      className="relative -my-[3%] h-auto w-full drop-shadow-[0_10px_12px_rgba(42,22,87,0.2)]"
    />
    <Breeze className="rotate-180" />
  </div>
);

// "No surprises": the live delivery charge from Admin › Settings, as the cart adds it
const DeliveryLine = () => {
  const offer = useShippingOfferData();
  if (!offer) return <ContentIcon name="truck" className="h-16 w-16 text-plum-800" />;
  return (
    <div className="rounded-2xl bg-white p-3.5 shadow-card sm:p-5">
      <p className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <span className="flex items-center gap-2 text-sm font-semibold text-ink sm:text-[0.9375rem]">
          <Truck aria-hidden="true" className="h-5 w-5 shrink-0 text-brand-500" />
          Delivery
        </span>
        <span className="font-display text-2xl leading-none text-ink">{offer.shippingFee > 0 ? formatPrice(offer.shippingFee) : "Free"}</span>
      </p>
      <p className="mt-3 hidden border-t border-line pt-3 text-pretty text-sm leading-snug text-ink-soft sm:block lg:hidden xl:block">{offerSentence(offer)}</p>
    </div>
  );
};

// "Safe payments": a bank card with UPI and net banking beside it, under a lock
const PAY_CHIP = "absolute flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-xs font-semibold text-ink shadow-card sm:text-sm";

const PaymentCards = () => (
  <div className="relative mx-auto aspect-[1.7] w-full max-w-[17rem]">
    <div className="absolute inset-x-[9%] top-[5%] aspect-[1.6] -rotate-6 rounded-2xl bg-brand-gradient p-[7%] shadow-card">
      <span className="block h-[20%] w-[17%] rounded-md bg-tint-280" />
      <span className="mt-[15%] flex gap-[5%]">
        {[0, 1, 2, 3].map((group) => (
          <span key={group} className="h-1.5 flex-1 rounded-full bg-white/70" />
        ))}
      </span>
    </div>
    <span className={`${PAY_CHIP} right-0 top-0 rotate-3`}>UPI</span>
    <span className={`${PAY_CHIP} bottom-0 left-0 whitespace-nowrap`}>
      <Landmark className="h-4 w-4 text-brand-500" />
      Net banking
    </span>
    <span className="absolute bottom-[4%] right-[2%] hidden h-12 w-12 place-items-center rounded-full bg-plum-800 text-cream shadow-card sm:grid lg:hidden xl:grid">
      <Lock className="h-5 w-5" />
    </span>
  </div>
);

// What a tile shows goes with its icon, so entries can be reordered or added in the website editor
const VISUALS = { layers: LayerStack, wind: AiryPad, truck: DeliveryLine, lock: PaymentCards };
// Pack colours, in the order of the grid
const TINTS = ["bg-tint-320/45", "bg-tint-350/55", "bg-tint-280/50", "bg-iris-200/80"];

const BenefitTile = ({ icon, title, text, index }) => {
  const Visual = VISUALS[icon];
  return (
    <li className={`flex flex-col overflow-hidden rounded-[22px] p-4 sm:p-6 lg:min-h-[19rem] xl:p-7 ${TINTS[index % TINTS.length]}`}>
      <h3 className="text-balance font-display text-lg leading-tight text-ink sm:text-xl xl:text-2xl">{title}</h3>
      <p className="mt-1.5 text-pretty text-sm leading-relaxed text-ink-soft xl:text-[0.9375rem]">{text}</p>
      <div aria-hidden={icon === "truck" ? undefined : true} className="my-auto pt-5">
        {Visual ? <Visual /> : <ContentIcon name={icon} className="h-16 w-16 text-plum-800" />}
      </div>
    </li>
  );
};

export default BenefitTile;
