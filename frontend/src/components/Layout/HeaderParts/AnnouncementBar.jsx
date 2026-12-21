import { useEffect, useState } from "react";
import { AnimatePresence, m, useReducedMotion } from "framer-motion";
import { Gift } from "lucide-react";
import { TRUST_POINTS as YEAR_ROUND_POINTS, BRAND_GRADIENT } from "./navConfig";
import { CHRISTMAS } from "../../../utils/season";
import { CONTAINER } from "../../../constants/customerTheme";
import { useShippingOfferData } from "../../../hooks/Store/StoreHooks";
import { offerBarLabel } from "../../../utils/shippingOffer";

const ROTATE_MS = 3000;

// Christmas: a greeting first (in place of "25 Lakh+ Happy Women", to keep one line on laptops), festive red bar
const SEASON_POINTS = CHRISTMAS
  ? [{ icon: Gift, label: "Merry Christmas & Happy New Year!" }, ...YEAR_ROUND_POINTS.filter(({ label }) => !label.includes("Happy Women"))]
  : YEAR_ROUND_POINTS;
const BAR_GRADIENT = CHRISTMAS ? "bg-gradient-to-r from-[#7a0c1e] via-[#b3132f] to-[#d6008a]" : BRAND_GRADIENT;

// className: extra classes on the root (e.g. hide it on phones)
const AnnouncementBar = ({ className = "" }) => {
  const [index, setIndex] = useState(0);
  const reduceMotion = useReducedMotion();
  const shippingOffer = useShippingOfferData();
  const TRUST_POINTS = SEASON_POINTS.map((point) => (point.isDeliveryOffer ? { ...point, label: offerBarLabel(shippingOffer) } : point));

  // Mobile shows one trust point at a time
  useEffect(() => {
    if (reduceMotion) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % SEASON_POINTS.length), ROTATE_MS);
    return () => clearInterval(id);
  }, [reduceMotion]);

  const { icon: ActiveIcon, label: activeLabel } = TRUST_POINTS[index];

  return (
    <div className={`${BAR_GRADIENT} text-white/90 text-[11px] font-medium tracking-wide ${className}`}>
      <div className={`${CONTAINER} h-8 flex items-center justify-center`}>
        <div className="md:hidden flex items-center justify-center overflow-hidden">
          <AnimatePresence mode="wait" initial={false}>
            <m.p
              key={activeLabel}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.3 }}
              className="flex items-center gap-1.5 whitespace-nowrap"
            >
              <ActiveIcon size={12} aria-hidden="true" />
              {activeLabel}
            </m.p>
          </AnimatePresence>
        </div>

        <ul className="hidden md:flex items-center divide-x divide-white/25">
          {TRUST_POINTS.map(({ icon: Icon, label }) => (
            <li key={label} className="flex items-center gap-1.5 px-4 whitespace-nowrap">
              <Icon size={12} aria-hidden="true" />
              {label}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default AnnouncementBar;
