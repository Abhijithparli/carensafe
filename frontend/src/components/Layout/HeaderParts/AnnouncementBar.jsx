import { useState } from "react";
import { X } from "lucide-react";
import { SHELL } from "../../../constants/customerTheme";
import { useShippingOfferData } from "../../../hooks/Store/StoreHooks";
import { offerBarLabel } from "../../../utils/shippingOffer";
import { FOCUS_RING } from "./navConfig";

// Stays dismissed until the page is reloaded (each page renders its own header)
let isDismissed = false;

// Slim bar on top of every page: the live delivery offer (Admin › Settings)
const AnnouncementBar = () => {
  const [isHidden, setIsHidden] = useState(isDismissed);
  const shippingOffer = useShippingOfferData();
  if (isHidden) return null;

  const dismiss = () => {
    isDismissed = true;
    setIsHidden(true);
  };

  return (
    <div className="relative isolate overflow-hidden bg-[linear-gradient(0deg,rgba(36,21,37,0.16),rgba(36,21,37,0.16)),linear-gradient(90deg,#e94f9b_0%,#9a6de8_100%)] text-white">
      <div className="flex h-9 items-center justify-center px-12">
        <p className="flex items-center gap-2 truncate text-[11px] font-bold uppercase leading-none tracking-[0.03em] sm:text-xs">
          <span aria-hidden="true" className="text-white/60">
            ✦
          </span>
          <span className="truncate">{offerBarLabel(shippingOffer)}</span>
        </p>
      </div>
      <div className="pointer-events-none absolute inset-0">
        <div className={`${SHELL} flex h-full items-center justify-end`}>
          <button
            type="button"
            onClick={dismiss}
            aria-label="Dismiss announcement"
            className={`pointer-events-auto -mr-1.5 grid h-9 w-9 place-items-center rounded-full text-white/70 transition-colors hover:text-white ${FOCUS_RING}`}
          >
            <X aria-hidden="true" className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default AnnouncementBar;
