import toast from "react-hot-toast";
import { Loader2 } from "lucide-react";
import { useUpdateProductShipping } from "../../../hooks/Admin/SettingsHooks";

/**
 * Switch for one product's shipping fee (on: the product makes the order pay the fee set in Admin › Settings, unless
 * the cart reaches free shipping; off: it never does).
 */
const ShippingFeeToggle = ({ product }) => {
  const { mutate, isPending } = useUpdateProductShipping();
  const isOn = product.chargesShipping !== false;

  const toggle = () =>
    mutate(
      { id: product._id, chargesShipping: !isOn },
      {
        onSuccess: (response) => toast.success(response?.message || "Shipping fee updated"),
        onError: (error) => toast.error(error?.response?.data?.message || "Couldn't update the shipping fee."),
      }
    );

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isOn}
      aria-label={`Shipping fee for ${product.name}`}
      onClick={toggle}
      disabled={isPending}
      className="inline-flex items-center gap-2 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-60"
    >
      <span className={`relative inline-flex h-6 w-11 flex-shrink-0 items-center rounded-full transition-colors ${isOn ? "bg-indigo-600" : "bg-slate-300"}`}>
        <span className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${isOn ? "translate-x-5" : "translate-x-0.5"}`} />
      </span>
      <span className={`text-[13px] font-semibold ${isOn ? "text-slate-700" : "text-slate-400"}`}>{isOn ? "Charged" : "Free"}</span>
      {isPending && <Loader2 size={14} aria-hidden="true" className="animate-spin text-slate-400" />}
    </button>
  );
};

export default ShippingFeeToggle;
