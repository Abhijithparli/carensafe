import { Fragment, useEffect, useState } from "react";
import { ChevronDown, ChevronRight, Loader2, RotateCcw, Search, ShieldCheck } from "lucide-react";
import Pagination from "../../../components/common/Pagination";
import { useGetAuditLog, useGetAuditOptions } from "../../../hooks/Admin/AuditHooks";
import { usePageTitle } from "../../../hooks/common/usePageTitle";
import { getErrorMessage } from "../../../utils/errorMessage";
import { ADMIN_CARD, ADMIN_INPUT } from "../../../components/Admin/Orders/adminOrderStyles";

const PAGE_SIZE = 25;
const EMPTY_FILTERS = { search: "", action: "", adminId: "", from: "", to: "" };
const WHEN = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", second: "2-digit" });

// Pill colour by action group (full class strings, no dynamic Tailwind names)
const GROUP_STYLES = {
  admin: "bg-slate-100 text-slate-700",
  user: "bg-indigo-50 text-indigo-700",
  product: "bg-sky-50 text-sky-700",
  order: "bg-emerald-50 text-emerald-700",
  role: "bg-violet-50 text-violet-700",
  tag: "bg-violet-50 text-violet-700",
  member: "bg-violet-50 text-violet-700",
  bonus: "bg-amber-50 text-amber-700",
  report: "bg-teal-50 text-teal-700",
  system: "bg-rose-50 text-rose-700",
};
const FAILED_STYLE = "bg-rose-50 text-rose-700";
const actionStyle = (entry) => (entry.action.endsWith("_failed") ? FAILED_STYLE : GROUP_STYLES[entry.action.split(".")[0]] || GROUP_STYLES.admin);

const FIELD_LABELS = { firstName: "First name", lastName: "Last name", phone: "Phone", email: "Email" };
const showValue = (value) => (value === null || value === undefined || value === "" ? "(empty)" : String(value));

// The expanded row: field changes as old → new, otherwise the recorded request fields
const EntryDetails = ({ entry }) => {
  const { changes, ...rest } = entry.details || {};
  const changed = changes ? Object.entries(changes) : [];
  const hasRest = Object.keys(rest).length > 0;
  return (
    <div className="flex flex-col gap-3 text-[13px]">
      {changed.length > 0 && (
        <table className="w-full max-w-2xl text-left">
          <thead className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
            <tr>
              <th className="py-1 pr-4">Field</th>
              <th className="py-1 pr-4">Before</th>
              <th className="py-1">After</th>
            </tr>
          </thead>
          <tbody>
            {changed.map(([field, { from, to }]) => (
              <tr key={field} className="border-t border-slate-100">
                <td className="py-1.5 pr-4 font-semibold text-slate-700">{FIELD_LABELS[field] || field}</td>
                <td className="py-1.5 pr-4 text-rose-600 line-through decoration-rose-300">{showValue(from)}</td>
                <td className="py-1.5 font-semibold text-emerald-700">{showValue(to)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {hasRest && (
        <pre className="max-h-64 overflow-auto whitespace-pre-wrap break-all rounded-xl bg-slate-900 p-3 text-[12px] leading-relaxed text-slate-100">
          {JSON.stringify(rest, null, 2)}
        </pre>
      )}
      {changed.length === 0 && !hasRest && <p className="text-slate-400">No further details recorded.</p>}
      <p className="text-[12px] text-slate-400">
        {entry.targetId && <>Target id {entry.targetId} · </>}
        HTTP {entry.statusCode ?? "?"}
        {entry.userAgent && <> · {entry.userAgent}</>}
      </p>
    </div>
  );
};

/**
 * Admin › Audit log: every admin operation that changed data (plus logins, failed logins and exports), newest first.
 * Read-only; entries can't be edited or deleted. Written by the API's adminAudit middleware (config/audit.js).
 */
const AdminAuditLogPage = () => {
  usePageTitle("Admin · Audit log");
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [searchInput, setSearchInput] = useState("");
  const [page, setPage] = useState(1);
  const [expanded, setExpanded] = useState(null);

  // Search waits 400 ms after typing and goes back to page 1
  useEffect(() => {
    const timer = setTimeout(() => {
      setFilters((current) => (current.search === searchInput.trim() ? current : { ...current, search: searchInput.trim() }));
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const setFilter = (key, value) => {
    setFilters((current) => ({ ...current, [key]: value }));
    setPage(1);
  };
  const reset = () => {
    setFilters(EMPTY_FILTERS);
    setSearchInput("");
    setPage(1);
  };

  const { data, isLoading, isError, error, refetch, isFetching } = useGetAuditLog({ ...filters, page, limit: PAGE_SIZE });
  const { data: optionsData } = useGetAuditOptions();
  const actions = optionsData?.data?.actions || [];
  const admins = optionsData?.data?.admins || [];
  const entries = data?.data || [];
  const pagination = data?.pagination || { total: 0, totalPages: 1 };
  const isFiltered = Object.values(filters).some(Boolean) || searchInput;

  return (
    <div className="mx-auto max-w-7xl p-4 sm:p-6 flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="flex items-center gap-2 text-[24px] font-bold leading-tight tracking-tight text-slate-900">
          <ShieldCheck size={24} className="text-indigo-600" aria-hidden="true" /> Audit log
        </h1>
        <p className="text-[14px] text-slate-500">
          Every change made from the admin panel, plus logins and exports. Entries can't be edited or deleted.
        </p>
      </div>

      {/* Filters */}
      <div className={`${ADMIN_CARD} p-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6`}>
        <div className="relative sm:col-span-2">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true" />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Admin, user email, target or IP…"
            aria-label="Search the audit log"
            className={`${ADMIN_INPUT} pl-9`}
          />
        </div>
        <select value={filters.action} onChange={(e) => setFilter("action", e.target.value)} aria-label="Action" className={ADMIN_INPUT}>
          <option value="">All actions</option>
          {actions.map(({ action, label }) => (
            <option key={action} value={action}>
              {label}
            </option>
          ))}
        </select>
        <select value={filters.adminId} onChange={(e) => setFilter("adminId", e.target.value)} aria-label="Admin" className={ADMIN_INPUT}>
          <option value="">All admins</option>
          {admins.map((admin) => (
            <option key={admin.adminId} value={admin.adminId}>
              {admin.adminName || admin.adminEmail}
            </option>
          ))}
        </select>
        <input type="date" value={filters.from} max={filters.to || undefined} onChange={(e) => setFilter("from", e.target.value)} aria-label="From date" className={ADMIN_INPUT} />
        <div className="flex gap-2">
          <input type="date" value={filters.to} min={filters.from || undefined} onChange={(e) => setFilter("to", e.target.value)} aria-label="To date" className={ADMIN_INPUT} />
          {isFiltered && (
            <button type="button" onClick={reset} title="Clear filters" aria-label="Clear filters" className="inline-flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50">
              <RotateCcw size={16} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Entries */}
      <div className={`${ADMIN_CARD} overflow-hidden`}>
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3 text-[13px] text-slate-500">
          <span>
            {pagination.total} {pagination.total === 1 ? "entry" : "entries"}
          </span>
          {isFetching && !isLoading && <Loader2 size={16} className="animate-spin text-slate-400" aria-label="Updating" />}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13px]">
            <thead className="bg-slate-50/80 text-slate-500 font-bold border-b border-slate-100 uppercase tracking-wider text-[12px]">
              <tr>
                <th className="w-8 px-3 py-3" aria-label="Details" />
                <th className="px-4 py-3 whitespace-nowrap">When</th>
                <th className="px-4 py-3">Admin</th>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Target</th>
                <th className="px-4 py-3">IP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center text-slate-500">
                    <Loader2 size={22} className="mx-auto animate-spin text-indigo-500" aria-label="Loading" />
                  </td>
                </tr>
              ) : isError ? (
                <tr>
                  <td colSpan="6" className="px-6 py-10 text-center">
                    <p className="font-bold text-rose-500">{getErrorMessage(error, "Couldn't load the audit log.")}</p>
                    <button type="button" onClick={() => refetch()} className="mt-3 text-[13px] font-bold text-indigo-600 hover:underline">
                      Try again
                    </button>
                  </td>
                </tr>
              ) : entries.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center">
                    <ShieldCheck size={28} className="mx-auto text-slate-300" aria-hidden="true" />
                    <p className="mt-2 font-bold text-slate-600">{isFiltered ? "No entries match these filters" : "Nothing recorded yet"}</p>
                    <p className="text-[12.5px] text-slate-400">
                      {isFiltered ? "Try a different search or date range." : "Changes made in the admin panel will appear here."}
                    </p>
                  </td>
                </tr>
              ) : (
                entries.map((entry) => {
                  const isOpen = expanded === entry._id;
                  return (
                    <Fragment key={entry._id}>
                      <tr className="hover:bg-slate-50/50 transition-colors cursor-pointer" onClick={() => setExpanded(isOpen ? null : entry._id)}>
                        <td className="px-3 py-3 text-slate-400">
                          <button
                            type="button"
                            aria-expanded={isOpen}
                            aria-label={isOpen ? "Hide details" : "Show details"}
                            onClick={(e) => {
                              e.stopPropagation();
                              setExpanded(isOpen ? null : entry._id);
                            }}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-lg hover:bg-slate-100"
                          >
                            {isOpen ? <ChevronDown size={16} aria-hidden="true" /> : <ChevronRight size={16} aria-hidden="true" />}
                          </button>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap font-medium text-slate-600">{WHEN.format(new Date(entry.createdAt))}</td>
                        <td className="px-4 py-3">
                          {entry.adminId || entry.adminEmail ? (
                            <>
                              <p className="font-bold text-slate-800">{entry.adminName || "—"}</p>
                              <p className="text-[12px] text-slate-500">{entry.adminEmail}</p>
                            </>
                          ) : (
                            <span className="text-slate-400">Unknown</span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex rounded-full px-2.5 py-1 text-[12px] font-bold ${actionStyle(entry)}`}>{entry.actionLabel}</span>
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          {entry.targetLabel || entry.details?.email || (entry.targetId ? <span className="font-mono text-[12px]">{entry.targetId}</span> : "—")}
                        </td>
                        <td className="px-4 py-3 font-mono text-[12px] text-slate-500">{entry.ip || "—"}</td>
                      </tr>
                      {isOpen && (
                        <tr className="bg-slate-50/60">
                          <td />
                          <td colSpan="5" className="px-4 py-4">
                            <EntryDetails entry={entry} />
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Pagination currentPage={page} totalPages={pagination.totalPages} onPageChange={setPage} totalItems={pagination.total} itemsPerPage={PAGE_SIZE} />
    </div>
  );
};

export default AdminAuditLogPage;
