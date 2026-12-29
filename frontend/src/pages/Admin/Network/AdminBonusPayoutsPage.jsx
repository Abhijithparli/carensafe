import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { BadgeCheck, CalendarDays, ChevronDown, ChevronUp, FileSpreadsheet, ListOrdered, Loader2, Search, SlidersHorizontal, Wallet } from "lucide-react";
import Modal from "../../../components/common/Modal";
import Pagination from "../../../components/common/Pagination";
import ExportMenu from "../../../components/common/ExportMenu";
import AdjustBonusModal from "../../../components/Admin/Network/AdjustBonusModal";
import MemberPicker from "../../../components/Admin/Network/MemberPicker";
import { FIELD, FIELD_LABEL, FilterChips, FilterSelect, LIGHT_BUTTON, Select } from "../../../components/Admin/filterControls";
import { useExportBonus, useGetBonusEarners, useGetBonusEntries, useGetBonusSummary, usePayOutBonus } from "../../../hooks/Admin/BonusHooks";
import { useGetNetworkRoles } from "../../../hooks/Admin/NetworkHooks";
import { DATE_PRESETS, formatDayRange, presetRange } from "../../../utils/datePresets";
import { usePageTitle } from "../../../hooks/common/usePageTitle";
import { getErrorMessage } from "../../../utils/errorMessage";
import { formatPaise } from "../../../utils/wallet";
import { formatDate } from "../../../utils/date";
import { FRONTEND_ROUTES } from "../../../constants/frontendRoutes";
import { initials, memberName, roleStyle } from "../../../components/Admin/Network/networkStyles";
import PayoutAccountSection from "../../../components/Admin/Network/PayoutAccountSection";

const PAGE_SIZE = 20;
const CARD = "rounded-2xl border border-slate-200 bg-white";
const DARK_BUTTON =
  "inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3 text-[12.5px] font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500";
const STATUS_STYLES = {
  credited: "bg-amber-50 text-amber-800",
  paid: "bg-emerald-50 text-emerald-700",
  unallocated: "bg-slate-100 text-slate-600",
};
const STATUS_LABELS = { credited: "Unpaid", paid: "Paid", unallocated: "Unallocated" };

// How far below the chosen member to look ("" = every level)
const SCOPES = [
  { value: "", label: "Whole downline" },
  { value: "1", label: "Direct members only" },
  { value: "2", label: "Up to 2 levels down" },
  { value: "3", label: "Up to 3 levels down" },
];
const SORTS = [
  { value: "unpaid", label: "Most unpaid" },
  { value: "earned", label: "Most earned" },
  { value: "recent", label: "Latest bonus" },
  { value: "name", label: "Name (A–Z)" },
];
const LOGIN_STATUSES = { active: "Active", blocked: "Blocked" };
const DATE_FIELDS = { earned: "Earned", paid: "Paid out" };
const EMPTY_FILTERS = { roleId: "", accountStatus: "" };
// The most used ranges are buttons; the rest (and Custom) sit in the "More" menu
const QUICK_KEYS = ["", "today", "this_week", "this_month", "last_month"];
const QUICK_PRESETS = DATE_PRESETS.filter((option) => QUICK_KEYS.includes(option.value));
const MORE_PRESETS = DATE_PRESETS.filter((option) => !QUICK_KEYS.includes(option.value));
const EXPORT_OPTIONS = [
  { value: "earners", label: "Members summary (CSV)", description: "One row per member with the totals shown", icon: FileSpreadsheet, iconClass: "text-emerald-600" },
  { value: "entries", label: "Every bonus line (CSV)", description: "Each order item that paid a member, and adjustments", icon: ListOrdered, iconClass: "text-indigo-600" },
];

const scopeText = (levels, name, withAnchor) => {
  const team = levels === "1" ? `Direct members of ${name}` : levels ? `Downline of ${name} (${levels} levels)` : `Whole downline of ${name}`;
  return withAnchor ? `${name} + ${team.charAt(0).toLowerCase()}${team.slice(1)}` : team;
};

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
          <span className="block whitespace-nowrap font-medium text-slate-900">
            {entry.kind === "adjustment" ? `Adjustment${entry.orderNumber ? ` · ${entry.orderNumber}` : ""}` : entry.orderNumber}
          </span>
          {entry.kind === "adjustment" ? (
            <span className="block break-words text-[12px] text-slate-500">
              {entry.note}
              {entry.createdBy && ` · by ${entry.createdBy}`}
            </span>
          ) : (
            <span className="block text-[12px] text-slate-500">
              {entry.productName} × {entry.quantity}
              {entry.buyer?.firstName && ` · bought by ${memberName(entry.buyer)}`}
            </span>
          )}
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

// A member's (or the unallocated) bonus ledger. period ({ from, to, dateField, label }) limits a member's ledger to the
// page's date range; the unallocated ledger is always all time, like its total.
const EntriesModal = ({ target, period, onClose }) => {
  const [page, setPage] = useState(1);
  const range = !target?.unallocated && period?.label ? { from: period.from, to: period.to, dateField: period.dateField } : {};
  const filters = target?.unallocated ? { status: "unallocated", page, limit: 15 } : { earnerId: target?.userId, ...range, page, limit: 15 };
  const { data, isLoading } = useGetBonusEntries(filters, Boolean(target));
  const entries = data?.data || [];
  const pagination = data?.pagination || { total: 0, totalPages: 1 };

  return (
    <Modal open={Boolean(target)} title={target?.unallocated ? "Unallocated amounts" : `${memberName(target)} · level bonus`}
      description={range.dateField ? `Newest first · ${DATE_FIELDS[range.dateField].toLowerCase()} ${period.label}` : "Newest first"} size="lg" onClose={onClose}>
      {isLoading ? (
        <div className="flex justify-center py-10">
          <Loader2 size={22} className="animate-spin text-slate-400" aria-label="Loading bonuses" />
        </div>
      ) : entries.length === 0 ? (
        <p className="py-10 text-center text-[13px] text-slate-500">{range.dateField ? "No bonuses in this period." : "No bonuses yet."}</p>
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
      description={earner ? `${memberName(earner)} is owed ${formatPaise(earner.owedPaise)} from ${earner.owedCount} bonus${earner.owedCount === 1 ? "" : "es"}.` : ""}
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
            The full {formatPaise(earner.owedPaise)} is settled at once (every unpaid bonus, whatever dates the list is filtered to) and taken out of
            their wallet. Pay them outside the app (bank transfer, UPI…) before or after marking it here.
          </p>
          <div className="flex flex-col gap-1.5">
            <span className="text-[13px] font-semibold text-slate-700">Pay to</span>
            <PayoutAccountSection key={earner.userId} userId={earner.userId} memberFirstName={earner.firstName} />
          </div>
          <label className="flex flex-col gap-1.5">
            <span className="text-[13px] font-semibold text-slate-700">Note (optional)</span>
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
              Mark {formatPaise(earner.owedPaise)} as paid
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
};

/**
 * Admin › Bonus payouts: what's owed / paid / unallocated, every earner with filters (role, downline of a member,
 * login status, date range with quick presets on the earned or paid-out date), CSV exports of what matches,
 * "Mark as paid" for the member's whole unpaid amount, and each member's bonus ledger.
 */
const AdminBonusPayoutsPage = () => {
  usePageTitle("Admin · Bonus payouts");
  const [term, setTerm] = useState("");
  const [search, setSearch] = useState("");
  const [onlyUnpaid, setOnlyUnpaid] = useState(true);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [anchor, setAnchor] = useState(null);
  const [levels, setLevels] = useState("");
  const [withAnchor, setWithAnchor] = useState(false);
  const [preset, setPreset] = useState("");
  const [custom, setCustom] = useState({ from: "", to: "" });
  const [dateField, setDateField] = useState("earned");
  const [sort, setSort] = useState("unpaid");
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);
  const [payFor, setPayFor] = useState(null);
  const [ledgerFor, setLedgerFor] = useState(null);
  const [adjustFor, setAdjustFor] = useState(null);
  const { data: summaryData } = useGetBonusSummary();
  const summary = summaryData?.data;
  const { data: rolesData } = useGetNetworkRoles();
  const roles = rolesData?.data || [];
  const { mutate: runExport, isPending: isExporting } = useExportBonus();

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(term.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [term]);

  // Date range: a preset, or the custom dates (held back while reversed)
  const isMorePreset = MORE_PRESETS.some((option) => option.value === preset);
  const customReversed = preset === "custom" && Boolean(custom.from && custom.to && custom.from > custom.to);
  const range = preset === "custom" ? (customReversed ? { from: "", to: "" } : custom) : presetRange(preset);
  const hasRange = Boolean(range.from || range.to);
  const presetLabel = DATE_PRESETS.find((option) => option.value === preset)?.label;
  const rangeLabel = hasRange ? (preset === "custom" ? formatDayRange(range.from, range.to) : `${presetLabel} (${formatDayRange(range.from, range.to)})`) : "";
  // Paid-out dates only match paid bonuses, so "only unpaid" can't apply to them
  const paidDates = dateField === "paid" && hasRange;
  const unpaidOnly = onlyUnpaid && !paidDates;

  // What the API gets: only the filters that are set
  const query = Object.fromEntries(
    Object.entries({
      search,
      ...filters,
      downlineOf: anchor?.userId || "",
      levels: anchor ? levels : "",
      withAnchor: anchor && withAnchor ? "true" : "",
      from: range.from,
      to: range.to,
      dateField: hasRange ? dateField : "",
      onlyUnpaid: String(unpaidOnly),
      sort,
    }).filter(([, value]) => value !== "")
  );
  const { data, isLoading, isFetching, isError, refetch } = useGetBonusEarners({ ...query, page, limit: PAGE_SIZE });
  const earners = data?.data || [];
  const pagination = data?.pagination || { total: 0, totalPages: 1 };
  const totals = data?.totals;

  const setFilter = (key, value) => {
    setFilters((current) => ({ ...current, [key]: value }));
    setPage(1);
  };
  const changeAnchor = (member) => {
    setAnchor(member);
    if (!member) setWithAnchor(false);
    setPage(1);
  };
  const choosePreset = (value) => {
    setPreset(value);
    setPage(1);
  };
  const clearAll = () => {
    setTerm("");
    setSearch("");
    setFilters(EMPTY_FILTERS);
    changeAnchor(null);
    setLevels("");
    setPreset("");
    setCustom({ from: "", to: "" });
  };

  const roleName = roles.find((role) => role._id === filters.roleId)?.name || "…";
  const chips = [
    search && { key: "search", label: `Search: "${search}"`, clear: () => { setTerm(""); setSearch(""); setPage(1); } },
    hasRange && { key: "dates", label: `${DATE_FIELDS[dateField]}: ${rangeLabel}`, clear: () => choosePreset("") },
    anchor && { key: "downline", label: scopeText(levels, memberName(anchor), withAnchor), clear: () => changeAnchor(null) },
    filters.roleId && { key: "role", label: `Role: ${roleName}`, clear: () => setFilter("roleId", "") },
    filters.accountStatus && { key: "login", label: `Login: ${LOGIN_STATUSES[filters.accountStatus]}`, clear: () => setFilter("accountStatus", "") },
  ].filter(Boolean);
  const panelCount = chips.filter((chip) => chip.key !== "search" && chip.key !== "dates").length;

  const exportCsv = (kind) => {
    // The bonus-lines export lists unpaid lines only while the list shows members with unpaid bonus
    const filtersForExport = kind === "entries" ? { ...query, onlyUnpaid: undefined, ...(unpaidOnly && { bonusStatus: "credited" }) } : query;
    runExport(
      { kind, filters: filtersForExport },
      {
        onSuccess: async (result) => {
          const payload = result.data;
          try {
            const { downloadBonusEarnersCsv, downloadBonusEntriesCsv } = await import("../../../components/Admin/Network/bonusExport");
            if (kind === "entries") downloadBonusEntriesCsv(payload);
            else downloadBonusEarnersCsv(payload, { inPeriod: hasRange });
            const noun = kind === "entries" ? ["bonus line", "bonus lines"] : ["member", "members"];
            toast.success(
              payload.truncated
                ? `Exported the first ${payload.limit.toLocaleString("en-IN")} of ${payload.total.toLocaleString("en-IN")} ${noun[1]}. Narrow the filters to get the rest.`
                : `Exported ${payload.total.toLocaleString("en-IN")} ${payload.total === 1 ? noun[0] : noun[1]}.`
            );
          } catch {
            toast.error("Couldn't create the CSV file. Please try again.");
          }
        },
        onError: (error) => toast.error(getErrorMessage(error, "Couldn't export. Please try again.")),
      }
    );
  };

  const period = hasRange ? { ...range, dateField, label: rangeLabel } : null;
  const amountHint = hasRange ? (dateField === "paid" ? "paid out in period" : "earned in period") : null;

  return (
    <div className="mx-auto max-w-7xl p-4 sm:p-6">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-[24px] font-bold leading-tight tracking-tight text-slate-900">Bonus payouts</h1>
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
        <Stat label="Owed to members" value={summary ? formatPaise(summary.unpaidPaise) : "—"} hint="Credited, not yet paid out · all time" />
        <Stat label="Paid out" value={summary ? formatPaise(summary.paidPaise) : "—"} hint="All time" />
        <button type="button" onClick={() => setLedgerFor({ unallocated: true })} className={`${CARD} px-4 py-3 text-left hover:bg-slate-50`}>
          <p className="text-[12px] font-medium text-slate-500">Unallocated (company keeps)</p>
          <p className="mt-0.5 text-[22px] font-semibold tabular-nums text-slate-900">{summary ? formatPaise(summary.unallocatedPaise) : "—"}</p>
          <p className="text-[11.5px] text-slate-400">No higher role in the upline · view</p>
        </button>
      </div>

      <div className={CARD}>
        {/* Toolbar */}
        <div className="flex flex-col gap-2 border-b border-slate-100 p-4 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              placeholder="Search by name, email or phone"
              aria-label="Search members"
              className={`${FIELD} w-full pl-10 pr-3`}
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label className={`inline-flex items-center gap-2 px-1 text-[13px] font-medium ${paidDates ? "text-slate-400" : "text-slate-600"}`}>
              <input
                type="checkbox"
                checked={unpaidOnly}
                disabled={paidDates}
                title={paidDates ? "Paid-out dates only match paid bonuses" : undefined}
                onChange={(e) => {
                  setOnlyUnpaid(e.target.checked);
                  setPage(1);
                }}
                className="h-4 w-4 rounded accent-slate-900"
              />
              Only unpaid
            </label>
            <button
              type="button"
              onClick={() => setShowFilters((value) => !value)}
              aria-expanded={showFilters}
              aria-controls="bonus-filters"
              className={`${LIGHT_BUTTON} ${showFilters ? "border-slate-400 bg-slate-50" : ""}`}
            >
              <SlidersHorizontal size={16} aria-hidden="true" /> Filters
              {panelCount > 0 && <span className="rounded-full bg-slate-900 px-1.5 text-[11.5px] font-bold leading-5 text-white">{panelCount}</span>}
            </button>
            <Select label="Sort by" value={sort} onChange={(value) => { setSort(value); setPage(1); }}>
              {SORTS.map((option) => (
                <option key={option.value} value={option.value}>
                  Sort: {option.label}
                </option>
              ))}
            </Select>
            <ExportMenu options={EXPORT_OPTIONS} onExport={exportCsv} busy={isExporting} disabled={isError || pagination.total === 0} />
          </div>
        </div>

        {/* Date range: which date + quick ranges, more in a menu, the resolved dates on the right */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2.5 border-b border-slate-100 px-4 py-3">
          <div role="radiogroup" aria-label="Which date to filter on" className="inline-flex flex-shrink-0 rounded-lg bg-slate-100 p-0.5">
            {Object.entries(DATE_FIELDS).map(([value, label]) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={dateField === value}
                onClick={() => { setDateField(value); setPage(1); }}
                className={`rounded-md px-3 py-1.5 text-[12.5px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 ${
                  dateField === value ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <span aria-hidden="true" className="hidden h-5 w-px bg-slate-200 sm:block" />
          <div role="radiogroup" aria-label="Date range" className="flex flex-wrap items-center gap-1.5">
            {QUICK_PRESETS.map((option) => (
              <button
                key={option.value || "all"}
                type="button"
                role="radio"
                aria-checked={preset === option.value}
                onClick={() => choosePreset(option.value)}
                className={`whitespace-nowrap rounded-full px-3 py-1.5 text-[12.5px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 ${
                  preset === option.value ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                {option.label}
              </button>
            ))}
            <label className="relative">
              <span className="sr-only">More date ranges</span>
              <select
                value={isMorePreset ? preset : ""}
                onChange={(e) => choosePreset(e.target.value || "")}
                className={`h-[30px] cursor-pointer appearance-none rounded-full py-0 pl-3 pr-8 text-[12.5px] font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 ${
                  isMorePreset ? "bg-slate-900 text-white" : "bg-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <option value="" disabled={isMorePreset}>
                  More
                </option>
                {MORE_PRESETS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.value === "custom" ? "Custom range" : option.label}
                  </option>
                ))}
              </select>
              <ChevronDown size={14} aria-hidden="true" className={`pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 ${isMorePreset ? "text-white" : "text-slate-500"}`} />
            </label>
          </div>
          {preset === "custom" && (
            <div className="flex items-center gap-1.5">
              <input
                type="date"
                aria-label="From"
                value={custom.from}
                max={custom.to || undefined}
                onChange={(e) => { setCustom((c) => ({ ...c, from: e.target.value })); setPage(1); }}
                className={`${FIELD} h-[30px] rounded-lg px-2 text-[12.5px]`}
              />
              <span className="text-[12px] text-slate-400">to</span>
              <input
                type="date"
                aria-label="To"
                value={custom.to}
                min={custom.from || undefined}
                onChange={(e) => { setCustom((c) => ({ ...c, to: e.target.value })); setPage(1); }}
                className={`${FIELD} h-[30px] rounded-lg px-2 text-[12.5px]`}
              />
            </div>
          )}
          <p className="ml-auto flex items-center gap-1.5 whitespace-nowrap text-[12.5px] text-slate-500">
            <CalendarDays size={14} aria-hidden="true" className="text-slate-400" />
            {hasRange ? (
              <span>
                {DATE_FIELDS[dateField]} <strong className="font-semibold text-slate-800">{formatDayRange(range.from, range.to)}</strong>
              </span>
            ) : (
              "All dates"
            )}
          </p>
          {customReversed && <p className="w-full text-[12.5px] font-semibold text-rose-600">"From" must be on or before "To"; the dates aren't applied yet.</p>}
        </div>

        {/* Filter panel */}
        {showFilters && (
          <div id="bonus-filters" className="grid grid-cols-1 gap-4 border-b border-slate-100 bg-slate-50/60 p-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <span className={FIELD_LABEL}>Downline of</span>
              <MemberPicker value={anchor} onChange={changeAnchor} allowTopLevel={false} clearLabel="Clear downline filter" placeholder="Pick a member to see their team's bonuses" />
              <label className={`mt-1 inline-flex items-center gap-2 text-[12.5px] font-medium ${anchor ? "text-slate-600" : "text-slate-400"}`}>
                <input
                  type="checkbox"
                  checked={withAnchor}
                  disabled={!anchor}
                  onChange={(e) => { setWithAnchor(e.target.checked); setPage(1); }}
                  className="h-4 w-4 rounded accent-slate-900"
                />
                Include {anchor ? anchor.firstName : "the member"} too
              </label>
            </div>
            <FilterSelect label="Levels below" value={levels} disabled={!anchor} onChange={(value) => { setLevels(value); setPage(1); }}>
              {SCOPES.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </FilterSelect>
            <div className="flex flex-col gap-4">
              <FilterSelect label="Role (current)" value={filters.roleId} onChange={(value) => setFilter("roleId", value)}>
                <option value="">All roles</option>
                {roles.map((role) => (
                  <option key={role._id} value={role._id}>
                    {role.name}
                  </option>
                ))}
              </FilterSelect>
              <FilterSelect label="Login" value={filters.accountStatus} onChange={(value) => setFilter("accountStatus", value)}>
                <option value="">Active and blocked</option>
                {Object.entries(LOGIN_STATUSES).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </FilterSelect>
            </div>
          </div>
        )}

        {/* Totals of everything that matches + active filters */}
        <div className="border-b border-slate-100 bg-slate-50/60">
          <dl className="grid grid-cols-2 divide-slate-200/70 sm:grid-cols-4 sm:divide-x">
            {[
              ["Members", pagination.total.toLocaleString("en-IN"), totals ? `${totals.bonusCount.toLocaleString("en-IN")} bonus ${totals.bonusCount === 1 ? "line" : "lines"}` : ""],
              ["Earned", totals ? formatPaise(totals.earnedPaise) : "—", amountHint],
              ["Unpaid", totals ? formatPaise(totals.unpaidPaise) : "—", null],
              ["Paid out", totals ? formatPaise(totals.paidPaise) : "—", null],
            ].map(([label, value, hint]) => (
              <div key={label} className="px-4 py-2.5">
                <dt className="flex items-center gap-1.5 text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
                  {label}
                  {label === "Members" && isFetching && !isLoading && <Loader2 size={12} className="animate-spin" aria-label="Updating" />}
                </dt>
                <dd className="mt-0.5 text-[16px] font-bold tabular-nums text-slate-900">
                  {value}
                  {hint && <span className="ml-1.5 text-[11.5px] font-medium text-slate-400">{hint}</span>}
                </dd>
              </div>
            ))}
          </dl>
          {chips.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 px-4 py-2.5">
              <FilterChips chips={chips} onClearAll={clearAll} />
            </div>
          )}
        </div>

        {/* relative: keeps the header's sr-only label inside the scroll area (otherwise it widens the whole page on phones) */}
        <div className="relative overflow-x-auto">
          <table className="w-full text-left text-[13.5px]">
            <thead className="bg-slate-50 text-[12.5px] font-semibold text-slate-600">
              <tr>
                <th className="px-5 py-3">Member</th>
                <th className="px-5 py-3">Role</th>
                <th className="px-5 py-3 text-right">Earned</th>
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
                  <td colSpan={7} className="py-14 text-center">
                    <Loader2 size={24} className="mx-auto animate-spin text-slate-400" aria-label="Loading earners" />
                  </td>
                </tr>
              ) : isError ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center">
                    <p className="font-semibold text-rose-500">Couldn't load bonus earners.</p>
                    <button type="button" onClick={() => refetch()} className="mt-2 text-[13px] font-semibold text-slate-700 underline underline-offset-4">
                      Try again
                    </button>
                  </td>
                </tr>
              ) : earners.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-14 text-center text-slate-500">
                    <Wallet size={28} className="mx-auto mb-2 text-slate-300" aria-hidden="true" />
                    {chips.length ? (
                      <>
                        No members match these filters.{" "}
                        <button type="button" onClick={clearAll} className="font-semibold text-slate-700 underline underline-offset-4">
                          Clear filters
                        </button>
                      </>
                    ) : unpaidOnly ? (
                      "Nobody is owed a bonus right now."
                    ) : (
                      "No level bonus has been earned yet."
                    )}
                  </td>
                </tr>
              ) : (
                earners.map((earner) => (
                  <tr key={earner.userId} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3">
                      <button type="button" onClick={() => setLedgerFor(earner)} className="flex items-center gap-3 text-left" title="View bonus history">
                        <span aria-hidden="true" className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${roleStyle(earner.role).avatar}`}>
                          {initials(earner)}
                        </span>
                        <span>
                          <span className="flex items-center gap-1.5">
                            <span className="font-medium text-slate-900 underline decoration-slate-200 underline-offset-2 hover:decoration-slate-900">{memberName(earner)}</span>
                            {earner.isBlocked && <span className="rounded bg-rose-50 px-1.5 text-[11px] font-semibold text-rose-600">Blocked</span>}
                          </span>
                          <span className="block text-[12px] text-slate-500">{earner.email}</span>
                        </span>
                      </button>
                    </td>
                    <td className="px-5 py-3">
                      {earner.role ? (
                        <span className={`whitespace-nowrap rounded-md border px-2 py-0.5 text-[12.5px] font-medium ${roleStyle(earner.role).chip}`}>{earner.role.name}</span>
                      ) : (
                        <span className="text-[12.5px] text-slate-400">Left the network</span>
                      )}
                    </td>
                    <td className="px-5 py-3 text-right tabular-nums text-slate-600">
                      {formatPaise(earner.earnedPaise)}
                      <span className="block text-[11.5px] text-slate-400">
                        {earner.bonusCount} {earner.bonusCount === 1 ? "bonus" : "bonuses"}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right tabular-nums">
                      <span className="font-semibold text-slate-900">{formatPaise(earner.unpaidPaise)}</span>
                      {earner.owedPaise !== earner.unpaidPaise && (
                        <span className="block whitespace-nowrap text-[11.5px] text-slate-500">{formatPaise(earner.owedPaise)} owed in total</span>
                      )}
                    </td>
                    <td className="px-5 py-3 text-right tabular-nums text-slate-600">{formatPaise(earner.paidPaise)}</td>
                    <td className="whitespace-nowrap px-5 py-3 text-slate-600">{formatDate(earner.lastBonusAt)}</td>
                    <td className="whitespace-nowrap px-5 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setAdjustFor(earner)}
                        aria-label={`Adjust ${memberName(earner)}'s bonus`}
                        className="mr-2 inline-flex h-9 items-center rounded-lg border border-slate-200 bg-white px-3 text-[12.5px] font-semibold text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                      >
                        Adjust
                      </button>
                      <button
                        type="button"
                        onClick={() => setPayFor(earner)}
                        disabled={!earner.owedPaise}
                        aria-label={`Mark ${memberName(earner)}'s bonus as paid`}
                        className={`${DARK_BUTTON} whitespace-nowrap`}
                      >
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
      <AdjustBonusModal member={adjustFor} onClose={() => setAdjustFor(null)} />
      <EntriesModal
        key={`${ledgerFor?.userId || (ledgerFor?.unallocated ? "unallocated" : "none")}:${period?.label || ""}`}
        target={ledgerFor}
        period={period}
        onClose={() => setLedgerFor(null)}
      />
    </div>
  );
};

export default AdminBonusPayoutsPage;
