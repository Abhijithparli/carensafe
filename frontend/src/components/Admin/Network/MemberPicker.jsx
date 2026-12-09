import { useEffect, useId, useState } from "react";
import { Loader2, Search, X } from "lucide-react";
import { useSearchNetworkMembers } from "../../../hooks/Admin/NetworkHooks";
import { ADMIN_INPUT } from "../Orders/adminOrderStyles";
import { MemberAvatar, RoleBadge } from "./networkUi";
import { memberName } from "./networkStyles";

/**
 * Pick a network member (e.g. a sponsor) by searching name / email / phone. `value` is the chosen member object or
 * null ("Top level"). `excludeId` hides one member from the results (the API still enforces every rule).
 */
const MemberPicker = ({ value, onChange, excludeId, placeholder = "Search members by name, email or phone", allowTopLevel = true, clearLabel = "Clear sponsor" }) => {
  const listId = useId();
  const [term, setTerm] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => setSearch(term.trim()), 300);
    return () => clearTimeout(timer);
  }, [term]);

  const { data, isFetching } = useSearchNetworkMembers({ search, limit: 8, page: 1 }, search.length > 0);
  const results = (data?.data || []).filter((member) => member.userId !== excludeId);

  if (value) {
    return (
      <div className="flex items-center gap-2.5 rounded-xl border border-indigo-200 bg-indigo-50/50 px-3 py-2">
        <MemberAvatar member={value} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[13.5px] font-bold text-slate-800">{memberName(value)}</span>
          <RoleBadge role={value.role} />
        </span>
        <button
          type="button"
          onClick={() => onChange(null)}
          aria-label={clearLabel}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-white hover:text-rose-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          <X size={16} aria-hidden="true" />
        </button>
      </div>
    );
  }

  return (
    <div className="relative">
      <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-3.5 top-[22px] -translate-y-1/2 text-slate-400" />
      <input
        type="search"
        value={term}
        onChange={(e) => setTerm(e.target.value)}
        placeholder={placeholder}
        aria-label="Search members"
        aria-controls={listId}
        className={`${ADMIN_INPUT} pl-10`}
      />
      {allowTopLevel && !search && <p className="mt-1.5 text-[12px] text-slate-400">No sponsor selected: top level of the network.</p>}
      {search && (
        <ul id={listId} className="mt-2 max-h-60 overflow-y-auto rounded-xl border border-slate-100 bg-white p-1 shadow-sm">
          {isFetching && results.length === 0 && (
            <li className="flex items-center gap-2 px-3 py-2 text-[12px] text-slate-400">
              <Loader2 size={14} className="animate-spin" aria-hidden="true" /> Searching…
            </li>
          )}
          {!isFetching && results.length === 0 && <li className="px-3 py-2 text-[12.5px] text-slate-500">No members match "{search}".</li>}
          {results.map((member) => (
            <li key={member.userId}>
              <button
                type="button"
                onClick={() => {
                  onChange(member);
                  setTerm("");
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                <MemberAvatar member={member} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-bold text-slate-800">{memberName(member)}</span>
                  <span className="block truncate text-[11.5px] text-slate-400">{member.email}</span>
                </span>
                <RoleBadge role={member.role} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default MemberPicker;
