import { useState } from "react";
import toast from "react-hot-toast";
import { AlertCircle, AlertTriangle, Loader2, Network } from "lucide-react";
import MemberPicker from "../Network/MemberPicker";
import { useGetNetworkSettings, useUpdateNetworkSettings } from "../../../hooks/Admin/SettingsHooks";
import { getErrorMessage } from "../../../utils/errorMessage";
import { ADMIN_LABEL, ADMIN_PRIMARY_BUTTON } from "../Orders/adminOrderStyles";

// The form, mounted once the saved setting is known (so the picker starts from it)
const DefaultSponsorForm = ({ settings }) => {
  const mutation = useUpdateNetworkSettings();
  const saved = settings?.defaultSponsor || null;
  const [selected, setSelected] = useState(saved);
  const isChanged = (selected?.userId || null) !== (saved?.userId || null);

  const save = () =>
    mutation.mutate(selected?.userId || null, {
      onSuccess: (response) => {
        setSelected(response?.data?.defaultSponsor || null);
        toast.success(response?.message || "Default sponsor saved");
      },
    });

  return (
    <>
      <div className="mt-6 flex flex-col gap-1.5">
        <span className={ADMIN_LABEL}>Default sponsor</span>
        <MemberPicker value={selected} onChange={setSelected} allowTopLevel={false} clearLabel="Turn the default sponsor off" />
        <p className="text-[12px] text-slate-400">
          {selected ? "New customers without a referral link are placed under this member." : "Off: new customers without a referral link stay outside the network."}
        </p>
      </div>

      {settings?.problem && !isChanged && (
        <div role="status" className="mt-4 flex items-start gap-2 rounded-xl bg-amber-50 px-4 py-3 text-[13px] font-semibold text-amber-700">
          <AlertTriangle size={16} className="mt-0.5 flex-shrink-0" aria-hidden="true" />
          <span>{settings.problem} Until this is fixed, new customers stay outside the network.</span>
        </div>
      )}

      {mutation.isError && (
        <div role="alert" className="mt-4 flex items-start gap-2 rounded-xl bg-rose-50 px-4 py-3 text-[13px] font-semibold text-rose-600">
          <AlertCircle size={16} className="mt-0.5 flex-shrink-0" aria-hidden="true" />
          {getErrorMessage(mutation.error, "Couldn't save the default sponsor.")}
        </div>
      )}

      <div className="mt-6 flex justify-end">
        <button type="button" onClick={save} disabled={!isChanged || mutation.isPending} className={`${ADMIN_PRIMARY_BUTTON} w-full sm:w-auto`}>
          {mutation.isPending && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
          {selected || !saved ? "Save default sponsor" : "Turn off"}
        </button>
      </div>
    </>
  );
};

/**
 * Admin › Settings › Network: the member new customers are placed under when they sign up without a working referral
 * link (with the referral role, so their orders earn level bonuses for that member's upline).
 */
const DefaultSponsorCard = () => {
  const { data, isLoading, isError, refetch } = useGetNetworkSettings();

  return (
    <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6" aria-labelledby="network-settings-heading">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
          <Network size={20} aria-hidden="true" />
        </span>
        <div>
          <h2 id="network-settings-heading" className="text-[16px] font-bold text-slate-800">
            Network
          </h2>
          <p className="mt-0.5 text-[13px] text-slate-500">
            Customers who sign up without a referral link are placed under the default sponsor with the referral role, so their orders earn level
            bonuses like referred customers&apos; orders. A referral link always wins. The sponsor must rank above the referral role. Existing customers
            can be assigned one by one from User Management.
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-10">
          <Loader2 size={24} className="animate-spin text-indigo-500" aria-label="Loading network settings" />
        </div>
      ) : isError ? (
        <div className="mt-6 flex flex-col items-center gap-3 rounded-xl bg-rose-50 py-6 text-center">
          <p className="text-[13px] font-semibold text-rose-600">Couldn&apos;t load the network settings.</p>
          <button type="button" onClick={() => refetch()} className="rounded-xl bg-white px-4 py-2 text-[13px] font-bold text-rose-600 shadow-sm hover:bg-rose-100">
            Try again
          </button>
        </div>
      ) : (
        <DefaultSponsorForm settings={data?.data} />
      )}
    </section>
  );
};

export default DefaultSponsorCard;
