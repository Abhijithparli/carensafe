import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { ArrowUp, Check, Info, Loader2, RotateCcw } from "lucide-react";
import { useGetBonusRules, useSaveProductBonusRules } from "../../../hooks/Admin/BonusHooks";
import { usePageTitle } from "../../../hooks/common/usePageTitle";
import { getErrorMessage } from "../../../utils/errorMessage";
import { FRONTEND_ROUTES } from "../../../constants/frontendRoutes";
import { roleStyle } from "../../../components/Admin/Network/networkStyles";

const CARD = "rounded-2xl border border-slate-200 bg-white";
const DARK_BUTTON =
  "inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3 text-[12.5px] font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500";

const toInput = (paise) => (paise ? String(paise / 100) : "");
const formatRupees = (rupees) => `₹${rupees.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
// "", "12", "12.5", "12.50" (≥ 0, at most 2 decimals)
const isValidAmount = (text) => text.trim() === "" || /^\d{1,6}(\.\d{1,2})?$/.test(text.trim());

// One product row: its own edit state, saved as a whole
const ProductRow = ({ product, roles }) => {
  const save = useSaveProductBonusRules();
  const initial = useMemo(() => Object.fromEntries(roles.map((role) => [role._id, toInput(product.amounts[role._id])])), [product, roles]);
  const [values, setValues] = useState(initial);
  const changed = roles.some((role) => (values[role._id] || "") !== (initial[role._id] || ""));
  const invalid = roles.some((role) => !isValidAmount(values[role._id] || ""));
  const perUnitTotal = roles.reduce((sum, role) => sum + (isValidAmount(values[role._id] || "") ? Number(values[role._id] || 0) : 0), 0);

  const submit = () =>
    save.mutate(
      { productId: product._id, amounts: roles.map((role) => ({ roleId: role._id, amount: Number(values[role._id] || 0) })) },
      {
        onSuccess: () => toast.success(`Level bonus saved for ${product.name}`),
        onError: (error) => toast.error(getErrorMessage(error, "Couldn't save these amounts.")),
      }
    );

  return (
    <tr className={product.isActive ? "" : "bg-slate-50/60"}>
      <th scope="row" className="sticky left-0 z-10 bg-inherit px-4 py-3 text-left font-normal">
        <span className="block max-w-[220px] truncate text-[13.5px] font-semibold text-slate-900">{product.name}</span>
        {!product.isActive && <span className="text-[11.5px] text-slate-400">Inactive</span>}
      </th>
      {roles.map((role) => {
        const value = values[role._id] || "";
        const bad = !isValidAmount(value);
        return (
          <td key={role._id} className="px-3 py-3">
            <label className="relative block">
              <span className="sr-only">
                {role.name} amount per unit for {product.name}
              </span>
              <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[13px] text-slate-400">₹</span>
              <input
                inputMode="decimal"
                value={value}
                placeholder="0"
                onChange={(e) => setValues((current) => ({ ...current, [role._id]: e.target.value }))}
                aria-invalid={bad}
                className={`h-9 w-28 rounded-lg border bg-white pl-6 pr-2 text-right text-[13.5px] tabular-nums text-slate-800 focus:outline-none focus:ring-2 ${
                  bad ? "border-rose-300 focus:ring-rose-200" : "border-slate-200 focus:border-slate-400 focus:ring-slate-200"
                }`}
              />
            </label>
          </td>
        );
      })}
      <td className="px-3 py-3 text-right text-[13px] tabular-nums text-slate-600">{perUnitTotal > 0 ? formatRupees(perUnitTotal) : "—"}</td>
      <td className="px-3 py-3">
        <div className="flex items-center justify-end gap-1.5">
          {changed && (
            <button
              type="button"
              onClick={() => setValues(initial)}
              aria-label={`Undo changes for ${product.name}`}
              title="Undo changes"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <RotateCcw size={15} aria-hidden="true" />
            </button>
          )}
          <button type="button" onClick={submit} disabled={!changed || invalid || save.isPending} className={DARK_BUTTON}>
            {save.isPending ? <Loader2 size={14} className="animate-spin" aria-hidden="true" /> : <Check size={14} aria-hidden="true" />}
            Save
          </button>
        </div>
      </td>
    </tr>
  );
};

/**
 * Admin › Level bonus: ₹ per unit each upline role earns from every product sold in its downline, with the
 * dynamic-compression rule explained. Roles that can never be in an upline (the lowest rank) aren't shown.
 */
const AdminLevelBonusPage = () => {
  usePageTitle("Admin · Level bonus");
  const { data, isLoading, isError, refetch } = useGetBonusRules();
  const allRoles = data?.data?.roles || [];
  const products = data?.data?.products || [];
  // Nobody can be placed under the lowest-ranked role(s), so they never appear in anyone's upline
  const lowestRank = allRoles.length ? Math.max(...allRoles.map((role) => role.rank)) : null;
  const roles = allRoles.filter((role) => role.rank !== lowestRank);
  const hiddenRoles = allRoles.filter((role) => role.rank === lowestRank);
  // The order compression walks them: from the customer upward (lowest rank first)
  const ladderExample = [...roles].sort((a, b) => b.rank - a.rank);

  return (
    <div className="mx-auto max-w-7xl p-4 sm:p-6">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-[24px] font-bold leading-tight tracking-tight text-slate-900">Level bonus</h1>
          <p className="mt-1 text-[13.5px] text-slate-500">₹ per unit each role earns when a product is bought in their downline.</p>
        </div>
        <Link
          to={FRONTEND_ROUTES.ADMIN_BONUS_PAYOUTS}
          className="inline-flex h-10 items-center rounded-xl border border-slate-200 bg-white px-4 text-[13.5px] font-semibold text-slate-700 no-underline hover:bg-slate-50"
        >
          Bonus payouts
        </Link>
      </div>

      <div className={`${CARD} mb-5 flex gap-3 p-4`}>
        <Info size={18} className="mt-0.5 flex-shrink-0 text-slate-400" aria-hidden="true" />
        <div className="text-[13px] leading-relaxed text-slate-600">
          <p className="font-semibold text-slate-900">How it works (dynamic compression)</p>
          <p className="mt-1">
            When a customer's order is confirmed, their upline is walked from the customer upward
            {ladderExample.length > 1 && (
              <>
                {" "}
                (
                {ladderExample.map((role, index) => (
                  <span key={role._id}>
                    {index > 0 && <ArrowUp size={11} className="mx-0.5 inline rotate-90 text-slate-400" aria-hidden="true" />}
                    <span className={`font-semibold ${roleStyle(role).text}`}>{role.name}</span>
                  </span>
                ))}
                )
              </>
            )}
            . The nearest member holding each role gets that role's amount × quantity. If nobody in the upline holds a role,
            its amount moves up to the next role that is present. Whatever is left above the top-most member stays with the company.
          </p>
          <p className="mt-1">Bonuses are credited to members' wallets instantly; settle them under Bonus payouts.</p>
          {hiddenRoles.length > 0 && (
            <p className="mt-1 text-slate-500">
              {hiddenRoles.map((role) => role.name).join(", ")} {hiddenRoles.length === 1 ? "isn't" : "aren't"} listed: nobody can be placed under the
              lowest rank, so {hiddenRoles.length === 1 ? "it" : "they"} never earn a level bonus.
            </p>
          )}
        </div>
      </div>

      <div className={CARD}>
        {isLoading ? (
          <div className="flex justify-center py-16">
            <Loader2 size={26} className="animate-spin text-slate-400" aria-label="Loading level bonus" />
          </div>
        ) : isError ? (
          <div className="py-12 text-center">
            <p className="font-semibold text-rose-500">Couldn't load the level bonus amounts.</p>
            <button type="button" onClick={() => refetch()} className="mt-3 rounded-lg bg-slate-100 px-4 py-2 text-[13px] font-semibold text-slate-700">
              Retry
            </button>
          </div>
        ) : roles.length === 0 ? (
          <p className="py-12 text-center text-[13.5px] text-slate-500">
            Create at least two ranked roles under{" "}
            <Link to={FRONTEND_ROUTES.ADMIN_NETWORK_SETTINGS} className="font-semibold text-slate-900 underline">
              Roles &amp; tags
            </Link>{" "}
            to set a level bonus.
          </p>
        ) : products.length === 0 ? (
          <p className="py-12 text-center text-[13.5px] text-slate-500">No products yet.</p>
        ) : (
          <div className="relative overflow-x-auto">
            <table className="w-full min-w-max text-left text-[13px]">
              <thead className="bg-slate-50 text-[12px] font-semibold text-slate-600">
                <tr>
                  <th scope="col" className="sticky left-0 z-10 bg-slate-50 px-4 py-3">
                    Product
                  </th>
                  {roles.map((role) => (
                    <th key={role._id} scope="col" className="px-3 py-3">
                      <span className="inline-flex items-center gap-1.5">
                        <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-full ${roleStyle(role).dot}`} />
                        {role.name}
                        <span className="font-normal text-slate-400">R{role.rank}</span>
                      </span>
                    </th>
                  ))}
                  <th scope="col" className="px-3 py-3 text-right">
                    Total / unit
                  </th>
                  <th scope="col" className="px-3 py-3">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {products.map((product) => (
                  <ProductRow key={`${product._id}:${JSON.stringify(product.amounts)}`} product={product} roles={roles} />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminLevelBonusPage;
