import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { BadgeCheck, ChevronDown, ChevronUp, Loader2, Search, Wallet } from "lucide-react";
import Modal from "../../../components/common/Modal";
import Pagination from "../../../components/common/Pagination";
import { useGetBonusEarners, useGetBonusEntries, useGetBonusSummary, usePayOutBonus } from "../../../hooks/Admin/BonusHooks";
import { usePageTitle } from "../../../hooks/common/usePageTitle";
import { getErrorMessage } from "../../../utils/errorMessage";
import { formatPaise } from "../../../utils/wallet";
import { formatDate } from "../../../utils/date";
import { FRONTEND_ROUTES } from "../../../constants/frontendRoutes";
import { initials, memberName, roleStyle } from "../../../components/Admin/Network/networkStyles";

const PAGE_SIZE = 20;
const CARD = "rounded-2xl border border-slate-200 bg-white";
const DARK_BUTTON =
  "inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-3 text-[12.5px] font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400";
const STATUS_STYLES = {
  credited: "bg-amber-50 text-amber-800",
  paid: "bg-emerald-50 text-emerald-700",
  unallocated: "bg-slate-100 text-slate-600",
};
const STATUS_LABELS = { credited: "Unpaid", paid: "Paid", unallocated: "Unallocated" };

const Stat = ({ label, value, hint }) => (
  <div className={`${CARD} px-4 py-3`}>
    <p className="text-[12px] font-medium text-slate-500">{label}</p>
    <p className="mt-0.5 text-[22px] font-semibold tabular-nums text-slate-900">{value}</p>
    {hint && <p className="text-[11.5px] text-slate-400">{hint}</p>}
  </div>
);

// One ledger row; the breakdown shows which role amounts (own / compressed) make it up
const EntryRow = ({ entry }) => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <tr className="align-top">
        <td className="whitespace-nowrap px-3 py-2.5 text-slate-600">{formatDate(entry.createdAt)}</td>
        <td className="px-3 py-2.5">
          <span className="block whitespace-nowrap font-medium text-slate-900">{entry.orderNumber}</span>
          <span className="block text-[12px] text-slate-500">
            {entry.productName} × {entry.quantity}
            {entry.buyer?.firstName && ` · bought by ${memberName(entry.buyer)}`}
          </span>
        </td>
        <td className="px-3 py-2.5 text-right tabular-nums">
          <span className="block font-semibold text-slate-900">{formatPaise(entry.amountPaise)}</span>
          {entry.compressedPaise > 0 && (
            <span className="block whitespace-nowrap text-[11.5px] text-slate-500">
              {formatPaise(entry.ownPaise)} own + {formatPaise(entry.compressedPaise)} compressed
            </span>
          )}
        </td>
        <td className="px-3 py-2.5">
          <span className={`rounded-md px-2 py-0.5 text-[12px] font-semibold ${STATUS_STYLES[entry.status]}`}>{STATUS_LABELS[entry.status]}</span>
        </td>
        <td className="px-2 py-2.5">
          {entry.breakdown?.length > 0 && (
            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              aria-expanded={open}
              aria-label="Show how this amount was made up"
              className="inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              {open ? <ChevronUp size={14} aria-hidden="true" /> : <ChevronDown size={14} aria-hidden="true" />}
            </button>
          )}
        </td>
      </tr>
      {open && (
        <tr>
          <td colSpan={5} className="bg-slate-50 px-3 py-2">
            <ul className="flex flex-col gap-1 text-[12px] text-slate-600">
              {entry.breakdown.map((part) => (
                <li key={part.roleId}>
                  <span className="font-semibold text-slate-800">{part.roleName}</span> {formatPaise(part.perUnitPaise)} × {entry.quantity} ={" "}
                  {formatPaise(part.amountPaise)}
                  {part.compressed && <span className="ml-1 text-slate-400">(nobody holds this role in the upline: compressed up)</span>}
                </li>
              ))}
            </ul>
          </td>
        </tr>
      )}
    </>
  );
};

// A member's (or the unallocated) bonus ledger
const EntriesModal = ({ target, onClose }) => {
  const [page, setPage] = useState(1);
  const filters = target?.unallocated ? { status: "unallocated", page, limit: 15 } : { earnerId: target?.userId, page, limit: 15 };
  const { data, isLoading } = useGetBonusEntries(filters, Boolean(target));
  const entries = data?.data || [];
  const pagination = data?.pagination || { total: 0, totalPages: 1 };

  return (
    <Modal open={Boolean(target)} title={target?.unallocated ? "Unallocated amounts" : `${memberName(target)} · level bonus`} description="Newest first" size="lg" onClose={onClose}>
      {isLoading ? (
        <div className="flex justify-center py-10">
          <Loader2 size={22} className="animate-spin text-slate-400" aria-label="Loading bonuses" />
        </div>
      ) : entries.length === 0 ? (
        <p className="py-10 text-center text-[13px] text-slate-500">No bonuses yet.</p>
      ) : (
        <>
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full min-w-[480px] text-left text-[13px]">
              <thead className="bg-slate-50 text-[12px] font-semibold text-slate-600">
                <tr>
                  <th className="px-3 py-2">Date</th>
                  <th className="px-3 py-2">Order</th>
                  <th className="px-3 py-2 text-right">Amount</th>
                  <th className="px-3 py-2">Status</th>
                  <th className="px-2 py-2">
                    <span className="sr-only">Details</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {entries.map((entry) => (
                  <EntryRow key={entry._id} entry={entry} />
                ))}
              </tbody>
            </table>
          </div>
          {pagination.totalPages > 1 && (
            <div className="mt-3">
              <Pagination currentPage={page} totalPages={pagination.totalPages} onPageChange={setPage} totalItems={pagination.total} itemsPerPage={15} />
            </div>
          )}
        </>
      )}
    </Modal>
  );
};

// "Mark as paid": settles the member's whole unpaid amount (optional note, e.g. a transfer reference)
const PayoutModal = ({ earner, onClose }) => {
  const payOut = usePayOutBonus();
  const [note, setNote] = useState("");
  return (
    <Modal
      open={Boolean(earner)}
      title="Mark bonus as paid"
      description={earner ? `${memberName(earner)} is owed ${formatPaise(earner.unpaidPaise)} from ${earner.unpaidCount} bonus${earner.unpaidCount === 1 ? "" : "es"}.` : ""}
      onClose={payOut.isPending ? () => {} : onClose}
    >
      {earner && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            payOut.mutate(
              { userId: earner.userId, note: note.trim() },
              {
                onSuccess: (response) => {
                  toast.success(`${formatPaise(response.data.amountPaise)} marked as paid to ${memberName(earner)}`);
                  onClose();
                },
                onError: (error) => toast.error(getErrorMessage(error, "Couldn't mark this bonus as paid.")),
              }
            );
          }}
          className="flex flex-col gap-4"
        >
          <p className="rounded-xl bg-slate-50 px-4 py-3 text-[13px] text-slate-600">
            The full {formatPaise(earner.unpaidPaise)} is settled at once and taken out of their wallet. Pay them outside the app (bank transfer, UPI…)
            before or after marking it here.
          </p>
          <label className="flex flex-col gap-1.5">
            <span className="text-[12px] font-semibold uppercase tracking-wide text-slate-500">Note (optional)</span>
            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={200}
              placeholder="e.g. UPI ref 4821…"
              className="h-11 rounded-xl border border-slate-200 px-3.5 text-[14px] text-slate-800 focus:border-slate-400 focus:outline-none focus:ring-4 focus:ring-slate-400/15"
            />
          </label>
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button type="button" onClick={onClose} disabled={payOut.isPending} className="h-11 rounded-xl bg-slate-100 px-5 text-[13.5px] font-semibold text-slate-700 hover:bg-slate-200">
              Cancel
            </button>
            <button type="submit" disabled={payOut.isPending} className={`${DARK_BUTTON} h-11 px-5 text-[13.5px]`}>
              {payOut.isPending ? <Loader2 size={15} className="animate-spin" aria-hidden="true" /> : <BadgeCheck size={15} aria-hidden="true" />}
              Mark {formatPaise(earner.unpaidPaise)} as paid
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
};

/**
 * Admin › Bonus payouts: what's owed / paid / unallocated, every earner (most owed first), "Mark as paid" for the full
 * unpaid amount, and each member's bonus ledger.
 */
const AdminBonusPayoutsPage = () => {
  usePageTitle("Admin · Bonus payouts");
  const [term, setTerm] = useState("");
  const [search, setSearch] = useState("");
  const [onlyUnpaid, setOnlyUnpaid] = useState(true);
  const [page, setPage] = useState(1);
  const [payFor, setPayFor] = useState(null);
  const [ledgerFor, setLedgerFor] = useState(null);
  const { data: summaryData } = useGetBonusSummary();
  const summary = summaryData?.data;
  const { data, isLoading, isError } = useGetBonusEarners({ search, onlyUnpaid: String(onlyUnpaid), page, limit: PAGE_SIZE });
  const earners = data?.data || [];
  const pagination = data?.pagination || { total: 0, totalPages: 1 };

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(term.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [term]);

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-[26px] font-semibold tracking-tight text-slate-900">Bonus payouts</h1>
          <p className="mt-1 text-[13.5px] text-slate-500">Level bonus credited to members, and what you've paid them.</p>
        </div>
        <Link
          to={FRONTEND_ROUTES.ADMIN_LEVEL_BONUS}
          className="inline-flex h-10 items-center rounded-xl border border-slate-200 bg-white px-4 text-[13.5px] font-semibold text-slate-700 no-underline hover:bg-slate-50"
        >
          Bonus amounts
        </Link>
      </div>

      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Stat label="Owed to members" value={summary ? formatPaise(summary.unpaidPaise) : "—"} hint="Credited, not yet paid out" />
        <Stat label="Paid out" value={summary ? formatPaise(summary.paidPaise) : "—"} />
        <button type="button" onClick={() => setLedgerFor({ unallocated: true })} className={`${CARD} px-4 py-3 text-left hover:bg-slate-50`}>
          <p className="text-[12px] font-medium text-slate-500">Unallocated (company keeps)</p>
          <p className="mt-0.5 text-[22px] font-semibold tabular-nums text-slate-900">{summary ? formatPaise(summary.unallocatedPaise) : "—"}</p>
          <p className="text-[11.5px] text-slate-400">No higher role in the upline · view</p>
        </button>
      </div>

      <div className={CARD}>
        <div className="flex flex-col gap-2 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative sm:w-80">
            <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              placeholder="Search members"
              aria-label="Search members"
              className="h-10 w-full rounded-xl border border-slate-200 pl-10 pr-3 text-[13.5px] focus:border-slate-400 focus:outline-none focus:ring-4 focus:ring-slate-400/15"
            />
          </div>
          <label className="inline-flex items-center gap-2 text-[13px] font-medium text-slate-600">
            <input
              type="checkbox"
              checked={onlyUnpaid}
              onChange={(e) => {
                setOnlyUnpaid(e.target.checked);
                setPage(1);
              }}
              className="h-4 w-4 rounded accent-slate-900"
            />
            Only members with unpaid bonus
          </label>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13.5px]">
            <thead className="bg-slate-50 text-[12.5px] font-semibold text-slate-600">
              <tr>
                <th className="px-5 py-3">Member</th>
                <th className="px-5 py-3">Role</th>
                <th className="px-5 py-3 text-right">Unpaid</th>
                <th className="px-5 py-3 text-right">Paid out</th>
                <th className="px-5 py-3">Last bonus</th>
                <th className="px-5 py-3 text-right">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="py-14 text-center">
                    <Loader2 size={24} className="mx-auto animate-spin text-slate-400" aria-label="Loading earners" />
                  </td>
                </tr>
              ) : isError ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center font-semibold text-rose-500">
                    Couldn't load bonus earners.
                  </td>
                </tr>
              ) : earners.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-14 text-center text-slate-500">
                    <Wallet size={28} className="mx-auto mb-2 text-slate-300" aria-hidden="true" />
                    {onlyUnpaid ? "Nobody is owed a bonus right now." : "No level bonus has been earned yet."}
                  </td>
                </tr>
              ) : (
                earners.map((earner) => (
                  <tr key={earner.userId} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3">
                      <button type="button" onClick={() => setLedgerFor(earner)} className="flex items-center gap-3 text-left" title="View bonus history">
                        <span aria-hidden="true" className={`flex h-8 w-8 items-center justify-center rounded-full text-[11px] font-bold ${roleStyle(earner.role).avatar}`}>
                          {initials(earner)}
                        </span>
                        <span>
                          <span className="block font-medium text-slate-900 underline decoration-slate-200 underline-offset-2 hover:decoration-slate-900">{memberName(earner)}</span>
                          <span className="block text-[12px] text-slate-500">{earner.email}</span>
                        </span>
                      </button>
                    </td>
                    <td className="px-5 py-3">
                      {earner.role ? (
                        <span className={`rounded-md border px-2 py-0.5 text-[12.5px] font-medium ${roleStyle(earner.role).chip}`}>{earner.role.name}</span>
                      ) : (
                        <span className="text-[12.5px] text-slate-400">Left the network</span>
                      )}
                    </td>
                    <td className="px-5 py-3 text-right font-semibold tabular-nums text-slate-900">{formatPaise(earner.unpaidPaise)}</td>
                    <td className="px-5 py-3 text-right tabular-nums text-slate-600">{formatPaise(earner.paidPaise)}</td>
                    <td className="px-5 py-3 text-slate-600">{formatDate(earner.lastBonusAt)}</td>
                    <td className="px-5 py-3 text-right">
                      <button type="button" onClick={() => setPayFor(earner)} disabled={!earner.unpaidPaise} className={DARK_BUTTON}>
                        <BadgeCheck size={14} aria-hidden="true" /> Mark as paid
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {pagination.totalPages > 1 && (
          <div className="border-t border-slate-100 p-3">
            <Pagination currentPage={page} totalPages={pagination.totalPages} onPageChange={setPage} totalItems={pagination.total} itemsPerPage={PAGE_SIZE} />
          </div>
        )}
      </div>

      <PayoutModal key={payFor?.userId || "none"} earner={payFor} onClose={() => setPayFor(null)} />
      <EntriesModal key={ledgerFor?.userId || (ledgerFor?.unallocated ? "unallocated" : "none")} target={ledgerFor} onClose={() => setLedgerFor(null)} />
    </div>
  );
};

export default AdminBonusPayoutsPage;
