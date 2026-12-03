import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { ChevronDown, Download, FileSpreadsheet, FileText, Loader2, Search, SlidersHorizontal, X } from "lucide-react";
import { useExportNetworkMembers, useGetNetworkRoles, useGetNetworkTags, useSearchNetworkMembers } from "../../../hooks/Admin/NetworkHooks";
import { getErrorMessage } from "../../../utils/errorMessage";
import Pagination from "../../common/Pagination";
import MemberPicker from "./MemberPicker";
import { TagBadge } from "./networkUi";
import { initials, memberName, roleStyle } from "./networkStyles";

const PAGE_SIZE = 15;

const LIGHT_BUTTON =
  "inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-[13.5px] font-semibold text-slate-700 hover:bg-slate-50 transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-slate-400/30 disabled:opacity-60";
const FIELD =
  "h-10 rounded-xl border border-slate-200 bg-white text-[13.5px] text-slate-700 focus:outline-none focus:border-slate-400 focus:ring-4 focus:ring-slate-400/15 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400";
const FIELD_LABEL = "text-[12px] font-semibold text-slate-600";

// How far below the chosen member to list ("" = every level)
const SCOPES = [
  { value: "", label: "Whole downline" },
  { value: "1", label: "Direct members only" },
  { value: "2", label: "Up to 2 levels down" },
  { value: "3", label: "Up to 3 levels down" },
];
const SORTS = [
  { value: "name", label: "Name (A–Z)" },
  { value: "joined_desc", label: "Newest first" },
  { value: "joined_asc", label: "Oldest first" },
  { value: "team_desc", label: "Largest team" },
  { value: "tree", label: "Tree order" },
];
const STATUSES = { active: "Active", blocked: "Blocked" };
const ACCOUNT_TYPES = { network: "Network members", customer: "Referred customers" };
const EMPTY_FILTERS = { roleId: "", tagId: "", status: "", accountType: "", joinedFrom: "", joinedTo: "" };

const DAY = new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "short", year: "numeric" });
const JOINED = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", day: "2-digit", month: "short", year: "numeric" });
// "2026-12-01" → "01 Dec 2026" (the input's own day, no time-zone shift)
const formatDay = (iso) => {
  const [year, month, day] = iso.split("-").map(Number);
  return DAY.format(new Date(year, month - 1, day));
};

const scopeText = (levels, name) => {
  if (levels === "1") return `Direct members of ${name}`;
  if (levels) return `Downline of ${name} (${levels} levels)`;
  return `Whole downline of ${name}`;
};

// Compact select for the toolbar (screen-reader label only)
const Select = ({ label, value, onChange, children }) => (
  <label className="relative">
    <span className="sr-only">{label}</span>
    <select value={value} onChange={(e) => onChange(e.target.value)} className={`${FIELD} cursor-pointer appearance-none bg-slate-50 pl-3.5 pr-9 font-medium`}>
      {children}
    </select>
    <ChevronDown size={15} aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500" />
  </label>
);

// Filter-panel select with a visible label
const FilterSelect = ({ label, value, onChange, disabled, children }) => (
  <label className="flex flex-col gap-1.5">
    <span className={FIELD_LABEL}>{label}</span>
    <span className="relative">
      <select value={value} disabled={disabled} onChange={(e) => onChange(e.target.value)} className={`${FIELD} w-full cursor-pointer appearance-none pl-3.5 pr-9`}>
        {children}
      </select>
      <ChevronDown size={15} aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500" />
    </span>
  </label>
);

const DateField = ({ label, value, onChange, min, max }) => (
  <label className="flex flex-col gap-1.5">
    <span className={FIELD_LABEL}>{label}</span>
    <input type="date" value={value} min={min} max={max} onChange={(e) => onChange(e.target.value)} className={`${FIELD} w-full px-3`} />
  </label>
);

// "Export" button with CSV / PDF choices; closes on outside click or Escape
const ExportMenu = ({ onExport, busy, disabled }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onPointer = (event) => {
      if (!ref.current?.contains(event.target)) setOpen(false);
    };
    const onKey = (event) => event.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const choose = (format) => {
    setOpen(false);
    onExport(format);
  };

  return (
    <div ref={ref} className="relative">
      <button type="button" onClick={() => setOpen((value) => !value)} disabled={busy || disabled} aria-haspopup="menu" aria-expanded={open} className={LIGHT_BUTTON}>
        {busy ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <Download size={16} aria-hidden="true" />}
        {busy ? "Exporting…" : "Export"}
      </button>
      {open && (
        <div role="menu" className="absolute right-0 z-20 mt-2 w-60 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg">
          <button type="button" role="menuitem" onClick={() => choose("csv")} className="flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400">
            <FileSpreadsheet size={18} aria-hidden="true" className="mt-0.5 text-emerald-600" />
            <span>
              <span className="block text-[13.5px] font-semibold text-slate-800">CSV (Excel)</span>
              <span className="block text-[12px] text-slate-500">Every column, opens in Excel or Sheets</span>
            </span>
          </button>
          <button type="button" role="menuitem" onClick={() => choose("pdf")} className="flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400">
            <FileText size={18} aria-hidden="true" className="mt-0.5 text-rose-600" />
            <span>
              <span className="block text-[13.5px] font-semibold text-slate-800">PDF</span>
              <span className="block text-[12px] text-slate-500">Printable table with the filters used</span>
            </span>
          </button>
        </div>
      )}
    </div>
  );
};

/**
 * List view: every member in a table with search, filters (downline of a member, how many levels, role, tag, status,
 * account type, joined dates), sorting, and CSV / PDF export of everything that matches. A row opens the details drawer.
 * initialDownline ({ member, levels }) starts the list on a member's downline (the drawer's "View in list").
 */
const MembersList = ({ selectedId, onSelect, initialDownline = null }) => {
  const [term, setTerm] = useState("");
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [anchor, setAnchor] = useState(initialDownline?.member || null);
  const [levels, setLevels] = useState(initialDownline?.levels ?? "");
  const [sort, setSort] = useState(initialDownline ? "tree" : "name");
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(Boolean(initialDownline));
  const { data: rolesData } = useGetNetworkRoles();
  const { data: tagsData } = useGetNetworkTags();
  const roles = rolesData?.data || [];
  const tags = tagsData?.data || [];

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(term.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [term]);

  const datesReversed = Boolean(filters.joinedFrom && filters.joinedTo && filters.joinedFrom > filters.joinedTo);
  // What the API gets: only the filters that are set (reversed dates are held back until fixed)
  const query = Object.fromEntries(
    Object.entries({
      search,
      ...filters,
      ...(datesReversed && { joinedFrom: "", joinedTo: "" }),
      downlineOf: anchor?.userId || "",
      levels: anchor ? levels : "",
      sort,
    }).filter(([, value]) => value !== "")
  );

  const { data, isLoading, isFetching, isError, refetch } = useSearchNetworkMembers({ ...query, page, limit: PAGE_SIZE });
  const { mutate: exportMembers, isPending: isExporting } = useExportNetworkMembers();
  const members = data?.data || [];
  const pagination = data?.pagination || { total: 0, totalPages: 1 };

  const setFilter = (key, value) => {
    setFilters((current) => ({ ...current, [key]: value }));
    setPage(1);
  };
  const changeAnchor = (member) => {
    setAnchor(member);
    setPage(1);
  };
  const clearAll = () => {
    setTerm("");
    setSearch("");
    setFilters(EMPTY_FILTERS);
    setAnchor(null);
    setLevels("");
    setPage(1);
  };

  // Active filters as removable chips (also printed on the PDF)
  const nameOf = (list, id) => list.find((item) => item._id === id)?.name || "…";
  const chips = [
    search && { key: "search", label: `Search: "${search}"`, clear: () => { setTerm(""); setSearch(""); setPage(1); } },
    anchor && { key: "downline", label: scopeText(levels, memberName(anchor)), clear: () => changeAnchor(null) },
    filters.roleId && { key: "role", label: `Role: ${nameOf(roles, filters.roleId)}`, clear: () => setFilter("roleId", "") },
    filters.tagId && { key: "tag", label: `Tag: ${nameOf(tags, filters.tagId)}`, clear: () => setFilter("tagId", "") },
    filters.status && { key: "status", label: `Status: ${STATUSES[filters.status]}`, clear: () => setFilter("status", "") },
    filters.accountType && { key: "account", label: ACCOUNT_TYPES[filters.accountType], clear: () => setFilter("accountType", "") },
    filters.joinedFrom && { key: "from", label: `Joined from ${formatDay(filters.joinedFrom)}`, clear: () => setFilter("joinedFrom", "") },
    filters.joinedTo && { key: "to", label: `Joined to ${formatDay(filters.joinedTo)}`, clear: () => setFilter("joinedTo", "") },
  ].filter(Boolean);
  const panelCount = chips.filter((chip) => chip.key !== "search").length;

  const runExport = (format) => {
    exportMembers(query, {
      onSuccess: async (result) => {
        const payload = result.data;
        try {
          const { downloadMembersCsv, downloadMembersPdf } = await import("./memberExport");
          const options = {
            anchorName: anchor ? memberName(anchor) : undefined,
            filterLines: chips.map((chip) => chip.label),
            sortLabel: SORTS.find((option) => option.value === sort)?.label,
          };
          if (format === "csv") downloadMembersCsv(payload, options);
          else await downloadMembersPdf(payload, options);
          toast.success(
            payload.truncated
              ? `Exported the first ${payload.limit.toLocaleString("en-IN")} of ${payload.total.toLocaleString("en-IN")} members. Narrow the filters to get the rest.`
              : `Exported ${payload.total} ${payload.total === 1 ? "member" : "members"}.`
          );
        } catch {
          toast.error(`Couldn't create the ${format.toUpperCase()} file. Please try again.`);
        }
      },
      onError: (error) => toast.error(getErrorMessage(error, "Couldn't export the members. Please try again.")),
    });
  };

  const levelHeader = anchor ? `Below ${anchor.firstName}` : "Level";

  return (
    <div className="rounded-2xl border border-slate-200 bg-white">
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
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setShowFilters((value) => !value)}
            aria-expanded={showFilters}
            aria-controls="network-member-filters"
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
          <ExportMenu onExport={runExport} busy={isExporting} disabled={isError || pagination.total === 0} />
        </div>
      </div>

      {/* Filter panel */}
      {showFilters && (
        <div id="network-member-filters" className="grid grid-cols-1 gap-4 border-b border-slate-100 bg-slate-50/60 p-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <span className={FIELD_LABEL}>Downline of</span>
            <MemberPicker value={anchor} onChange={changeAnchor} allowTopLevel={false} clearLabel="Clear downline filter" placeholder="Pick a member to list their team" />
          </div>
          <FilterSelect label="Levels below" value={levels} disabled={!anchor} onChange={(value) => { setLevels(value); setPage(1); }}>
            {SCOPES.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </FilterSelect>
          <FilterSelect label="Role" value={filters.roleId} onChange={(value) => setFilter("roleId", value)}>
            <option value="">All roles</option>
            {roles.map((role) => (
              <option key={role._id} value={role._id}>
                {role.name}
              </option>
            ))}
          </FilterSelect>
          <FilterSelect label="Tag" value={filters.tagId} onChange={(value) => setFilter("tagId", value)}>
            <option value="">All tags</option>
            {tags.map((tag) => (
              <option key={tag._id} value={tag._id}>
                {tag.name}
              </option>
            ))}
          </FilterSelect>
          <FilterSelect label="Status" value={filters.status} onChange={(value) => setFilter("status", value)}>
            <option value="">Active and blocked</option>
            {Object.entries(STATUSES).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </FilterSelect>
          <FilterSelect label="Account type" value={filters.accountType} onChange={(value) => setFilter("accountType", value)}>
            <option value="">All accounts</option>
            {Object.entries(ACCOUNT_TYPES).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </FilterSelect>
          <div className="grid grid-cols-2 gap-2">
            <DateField label="Joined from" value={filters.joinedFrom} max={filters.joinedTo || undefined} onChange={(value) => setFilter("joinedFrom", value)} />
            <DateField label="Joined to" value={filters.joinedTo} min={filters.joinedFrom || undefined} onChange={(value) => setFilter("joinedTo", value)} />
          </div>
          {datesReversed && <p className="text-[12.5px] font-semibold text-rose-600 sm:col-span-2 lg:col-span-4">"Joined from" must be on or before "Joined to"; the dates aren't applied yet.</p>}
        </div>
      )}

      {/* Active filters + result count */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 px-4 py-2.5">
        <span className="mr-1 flex items-center gap-1.5 text-[12.5px] font-semibold text-slate-600">
          {isFetching && !isLoading && <Loader2 size={13} className="animate-spin text-slate-400" aria-hidden="true" />}
          {pagination.total.toLocaleString("en-IN")} {pagination.total === 1 ? "member" : "members"}
        </span>
        {chips.map((chip) => (
          <span key={chip.key} className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white py-0.5 pl-2.5 pr-1 text-[12.5px] font-medium text-slate-700">
            {chip.label}
            <button
              type="button"
              onClick={chip.clear}
              aria-label={`Remove filter: ${chip.label}`}
              className="inline-flex h-5 w-5 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
            >
              <X size={12} aria-hidden="true" />
            </button>
          </span>
        ))}
        {chips.length > 1 && (
          <button type="button" onClick={clearAll} className="text-[12.5px] font-semibold text-slate-500 underline underline-offset-4 hover:text-slate-800">
            Clear all
          </button>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-[13.5px]">
          <thead className="bg-slate-50 text-[12.5px] font-semibold text-slate-600">
            <tr>
              <th className="px-5 py-3">Name</th>
              <th className="px-5 py-3">Role</th>
              <th className="px-5 py-3">Sponsor</th>
              <th className="px-5 py-3 whitespace-nowrap">{levelHeader}</th>
              <th className="px-5 py-3">Team</th>
              <th className="px-5 py-3">Tags</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3">Joined</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading ? (
              <tr>
                <td colSpan={8} className="py-14 text-center">
                  <Loader2 size={24} className="mx-auto animate-spin text-slate-400" aria-label="Loading members" />
                </td>
              </tr>
            ) : isError ? (
              <tr>
                <td colSpan={8} className="py-10 text-center">
                  <p className="font-semibold text-rose-500">Couldn't load members.</p>
                  <button type="button" onClick={() => refetch()} className="mt-2 text-[13px] font-semibold text-slate-700 underline underline-offset-4">
                    Try again
                  </button>
                </td>
              </tr>
            ) : members.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-12 text-center text-slate-500">
                  {chips.length ? (
                    <>
                      No members match these filters.{" "}
                      <button type="button" onClick={clearAll} className="font-semibold text-slate-700 underline underline-offset-4">
                        Clear filters
                      </button>
                    </>
                  ) : (
                    "No members yet."
                  )}
                </td>
              </tr>
            ) : (
              members.map((member) => (
                <tr key={member.userId} className={`cursor-pointer transition-colors ${selectedId === member.userId ? "bg-slate-50" : "hover:bg-slate-50/70"}`} onClick={() => onSelect(member.userId)}>
                  <td className="px-5 py-3">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelect(member.userId);
                      }}
                      className="flex items-center gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
                    >
                      {member.avatarUrl ? (
                        <img src={member.avatarUrl} alt="" className="h-8 w-8 flex-shrink-0 rounded-full object-cover" />
                      ) : (
                        <span aria-hidden="true" className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${roleStyle(member.role).avatar}`}>
                          {initials(member)}
                        </span>
                      )}
                      <span className="min-w-0">
                        <span className="block font-medium text-slate-900">{memberName(member)}</span>
                        <span className="block text-[12px] text-slate-500">{member.email}</span>
                      </span>
                    </button>
                  </td>
                  <td className="px-5 py-3">
                    <span className={`whitespace-nowrap rounded-md border px-2 py-0.5 text-[12.5px] font-medium ${roleStyle(member.role).chip}`}>{member.role?.name}</span>
                  </td>
                  <td className="px-5 py-3 text-slate-600">
                    {member.sponsor ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelect(member.sponsor.userId);
                        }}
                        className="whitespace-nowrap text-left hover:text-slate-900 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
                      >
                        {memberName(member.sponsor)}
                      </button>
                    ) : (
                      <span className="text-slate-400">Top level</span>
                    )}
                  </td>
                  <td className="px-5 py-3 text-slate-600">{anchor ? member.relativeLevel : member.depth + 1}</td>
                  <td className="px-5 py-3 text-slate-600">{member.downlineCount}</td>
                  <td className="px-5 py-3">
                    <span className="flex flex-wrap gap-1">
                      {member.tags.map((tag) => (
                        <TagBadge key={tag._id} tag={tag} />
                      ))}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    {member.isBlocked ? (
                      <span className="rounded-md bg-rose-50 px-2 py-0.5 text-[12px] font-semibold text-rose-600">Blocked</span>
                    ) : (
                      <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[12px] font-semibold text-emerald-700">Active</span>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3 text-slate-600">{member.joinedAt ? JOINED.format(new Date(member.joinedAt)) : "—"}</td>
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
  );
};

export default MembersList;
