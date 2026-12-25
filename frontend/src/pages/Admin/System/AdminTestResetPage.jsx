import { useState } from "react";
import toast from "react-hot-toast";
import { AlertTriangle, Database, Loader2, Lock, RefreshCcwDot, ShieldCheck } from "lucide-react";
import { useGetTestResetStatus, useRunTestReset } from "../../../hooks/Admin/SystemHooks";
import { usePageTitle } from "../../../hooks/common/usePageTitle";
import { getErrorMessage } from "../../../utils/errorMessage";

const CARD = "rounded-2xl border border-slate-200 bg-white p-5";

// Admin › Test reset: deletes every non-admin account and its data, for testing. The API only allows it when
// ALLOW_TEST_RESET=true (and never with NODE_ENV=production).
const AdminTestResetPage = () => {
  usePageTitle("Admin · Test reset");
  const { data, isLoading, isError, refetch } = useGetTestResetStatus();
  const { mutate: reset, isPending } = useRunTestReset();
  const [typed, setTyped] = useState("");
  const status = data?.data;
  const counts = status?.counts || {};
  const total = Object.values(counts).reduce((sum, count) => sum + count, 0);
  const canReset = status?.enabled && typed === status.confirmation && total > 0 && !isPending;

  const submit = (event) => {
    event.preventDefault();
    if (!canReset) return;
    reset(typed, {
      onSuccess: (result) => {
        const accounts = result.data.deleted["customer / network accounts"];
        toast.success(`Reset done: ${accounts} ${accounts === 1 ? "account" : "accounts"} and their data deleted.`);
        setTyped("");
      },
      onError: (error) => toast.error(getErrorMessage(error, "Couldn't reset. Nothing was deleted.")),
    });
  };

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="mb-5 flex items-center gap-3">
        <span aria-hidden="true" className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
          <RefreshCcwDot size={18} />
        </span>
        <div>
          <h1 className="text-[24px] font-bold leading-tight tracking-tight text-slate-900">Test reset</h1>
          <p className="text-[13px] text-slate-500">Start testing from a clean slate. Admin accounts and the store setup stay.</p>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16">
          <Loader2 size={28} className="animate-spin text-slate-400" aria-label="Loading" />
        </div>
      ) : isError ? (
        <div className={`${CARD} text-center`}>
          <p className="font-semibold text-rose-500">Couldn't load the reset status.</p>
          <button type="button" onClick={() => refetch()} className="mt-2 text-[13px] font-semibold text-slate-700 underline underline-offset-4">
            Try again
          </button>
        </div>
      ) : !status?.enabled ? (
        <div className={CARD}>
          <div className="flex items-start gap-3">
            <Lock size={20} aria-hidden="true" className="mt-0.5 text-slate-500" />
            <div className="text-[13.5px] text-slate-600">
              <p className="font-semibold text-slate-900">The test reset is turned off on this server.</p>
              <p className="mt-1">
                To use it on a testing server, set <code className="rounded bg-slate-100 px-1.5 py-0.5 text-[12.5px]">ALLOW_TEST_RESET=true</code> in{" "}
                <code className="rounded bg-slate-100 px-1.5 py-0.5 text-[12.5px]">backend/.env</code> and restart the API. It can't be turned on with{" "}
                <code className="rounded bg-slate-100 px-1.5 py-0.5 text-[12.5px]">NODE_ENV=production</code>.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-[13.5px] text-rose-800">
            <AlertTriangle size={20} aria-hidden="true" className="mt-0.5 flex-shrink-0" />
            <p>
              This permanently deletes <strong>every customer and network account</strong> with their orders, payments, wallets, bonuses, network
              places, addresses, carts and wishlists. It can't be undone. Use it on test data only.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className={CARD}>
              <h2 className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-wide text-slate-400">
                <Database size={14} aria-hidden="true" /> Database
              </h2>
              <p className="mt-1.5 font-mono text-[14px] text-slate-900">{status.database}</p>
            </div>
            <div className={CARD}>
              <h2 className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-wide text-slate-400">
                <ShieldCheck size={14} aria-hidden="true" /> Kept
              </h2>
              <p className="mt-1.5 text-[13px] text-slate-700">
                {status.adminEmails.length} admin {status.adminEmails.length === 1 ? "account" : "accounts"}, products, network roles and tags, level-bonus amounts.
              </p>
              <p className="mt-1 break-all text-[12px] text-slate-500">{status.adminEmails.join(", ")}</p>
            </div>
          </div>

          <div className={CARD}>
            <h2 className="text-[12px] font-semibold uppercase tracking-wide text-slate-400">Will be deleted</h2>
            <dl className="mt-3 grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2">
              {Object.entries(counts).map(([label, count]) => (
                <div key={label} className="flex items-center justify-between border-b border-dashed border-slate-100 pb-1.5 text-[13.5px]">
                  <dt className="capitalize text-slate-600">{label}</dt>
                  <dd className={`font-semibold ${count > 0 ? "text-slate-900" : "text-slate-400"}`}>{count.toLocaleString("en-IN")}</dd>
                </div>
              ))}
            </dl>
          </div>

          <form onSubmit={submit} className={CARD}>
            {total === 0 ? (
              <p className="text-[13.5px] text-slate-600">Nothing to delete: there are no customer or network accounts.</p>
            ) : (
              <>
                <label htmlFor="reset-confirmation" className="text-[13.5px] font-semibold text-slate-800">
                  Type <span className="font-mono text-rose-600">{status.confirmation}</span> to confirm
                </label>
                <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                  <input
                    id="reset-confirmation"
                    value={typed}
                    onChange={(e) => setTyped(e.target.value)}
                    autoComplete="off"
                    spellCheck={false}
                    className="h-11 w-full rounded-xl border border-slate-200 px-3.5 font-mono text-[14px] text-slate-800 focus:outline-none focus:border-rose-400 focus:ring-4 focus:ring-rose-500/10 sm:w-56"
                  />
                  <button
                    type="submit"
                    disabled={!canReset}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 text-[13.5px] font-semibold text-white hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-rose-500/30"
                  >
                    {isPending ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <RefreshCcwDot size={16} aria-hidden="true" />}
                    {isPending ? "Deleting…" : "Delete all test data"}
                  </button>
                </div>
              </>
            )}
          </form>
        </div>
      )}
    </div>
  );
};

export default AdminTestResetPage;
