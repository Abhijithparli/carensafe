import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, Loader2, Search, Settings2, UserPlus } from "lucide-react";
import { useGetNetworkOverview, useGetNetworkRoles, useGetNetworkTags, useSearchNetworkMembers } from "../../../hooks/Admin/NetworkHooks";
import { usePageTitle } from "../../../hooks/common/usePageTitle";
import { FRONTEND_ROUTES } from "../../../constants/frontendRoutes";
import Pagination from "../../../components/common/Pagination";
import NetworkOrgChart from "../../../components/Admin/Network/NetworkOrgChart";
import MemberDrawer from "../../../components/Admin/Network/MemberDrawer";
import AddMemberModal from "../../../components/Admin/Network/AddMemberModal";
import { TagBadge } from "../../../components/Admin/Network/networkUi";
import { initials, memberName, roleStyle } from "../../../components/Admin/Network/networkStyles";

const VIEWS = [
  { key: "tree", label: "Tree view" },
  { key: "list", label: "List view" },
];
const PAGE_SIZE = 15;

const DARK_BUTTON =
  "inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 text-[13.5px] font-semibold text-white hover:bg-slate-800 transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-slate-400/40";
const LIGHT_BUTTON =
  "inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-[13.5px] font-semibold text-slate-700 no-underline hover:bg-slate-50 transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-slate-400/30";
const FIELD =
  "h-10 rounded-xl border border-slate-200 bg-white text-[13.5px] text-slate-700 focus:outline-none focus:border-slate-400 focus:ring-4 focus:ring-slate-400/15";

const Stat = ({ label, value }) => (
  <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
    <p className="text-[12px] font-medium text-slate-500">{label}</p>
    <p className="mt-0.5 text-[20px] font-semibold text-slate-900">{value ?? "—"}</p>
  </div>
);

const Select = ({ label, value, onChange, children }) => (
  <label className="relative">
    <span className="sr-only">{label}</span>
    <select value={value} onChange={(e) => onChange(e.target.value)} className={`${FIELD} cursor-pointer appearance-none bg-slate-50 pl-3.5 pr-9 font-medium`}>
      {children}
    </select>
    <ChevronDown size={15} aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500" />
  </label>
);

// List view: every member in a table, searchable and filterable; a row opens the details drawer
const MembersList = ({ selectedId, onSelect }) => {
  const [term, setTerm] = useState("");
  const [search, setSearch] = useState("");
  const [roleId, setRoleId] = useState("");
  const [tagId, setTagId] = useState("");
  const [page, setPage] = useState(1);
  const { data: rolesData } = useGetNetworkRoles();
  const { data: tagsData } = useGetNetworkTags();
  const { data, isLoading, isError } = useSearchNetworkMembers({ search, roleId, tagId, page, limit: PAGE_SIZE });
  const members = data?.data || [];
  const pagination = data?.pagination || { total: 0, totalPages: 1 };

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(term.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [term]);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white">
      <div className="flex flex-col gap-2 border-b border-slate-100 p-4 md:flex-row md:items-center">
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
        <div className="flex gap-2">
          <Select label="Role" value={roleId} onChange={(value) => { setRoleId(value); setPage(1); }}>
            <option value="">Role: All</option>
            {(rolesData?.data || []).map((role) => (
              <option key={role._id} value={role._id}>
                {role.name}
              </option>
            ))}
          </Select>
          <Select label="Tag" value={tagId} onChange={(value) => { setTagId(value); setPage(1); }}>
            <option value="">Tag: All</option>
            {(tagsData?.data || []).map((tag) => (
              <option key={tag._id} value={tag._id}>
                {tag.name}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-[13.5px]">
          <thead className="bg-slate-50 text-[12.5px] font-semibold text-slate-600">
            <tr>
              <th className="px-5 py-3">Name</th>
              <th className="px-5 py-3">Email</th>
              <th className="px-5 py-3">Role</th>
              <th className="px-5 py-3">Level</th>
              <th className="px-5 py-3">Team</th>
              <th className="px-5 py-3">Tags</th>
              <th className="px-5 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading ? (
              <tr>
                <td colSpan={7} className="py-14 text-center">
                  <Loader2 size={24} className="mx-auto animate-spin text-slate-400" aria-label="Loading members" />
                </td>
              </tr>
            ) : isError ? (
              <tr>
                <td colSpan={7} className="py-10 text-center font-semibold text-rose-500">
                  Couldn't load members.
                </td>
              </tr>
            ) : members.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-slate-500">
                  {search || roleId || tagId ? "No members match these filters." : "No members yet."}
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
                        <img src={member.avatarUrl} alt="" className="h-8 w-8 rounded-full object-cover" />
                      ) : (
                        <span aria-hidden="true" className={`flex h-8 w-8 items-center justify-center rounded-full text-[11px] font-bold ${roleStyle(member.role).avatar}`}>
                          {initials(member)}
                        </span>
                      )}
                      <span className="font-medium text-slate-900">{memberName(member)}</span>
                    </button>
                  </td>
                  <td className="px-5 py-3 text-slate-600">{member.email}</td>
                  <td className="px-5 py-3">
                    <span className={`rounded-md border px-2 py-0.5 text-[12.5px] font-medium ${roleStyle(member.role).chip}`}>{member.role?.name}</span>
                  </td>
                  <td className="px-5 py-3 text-slate-600">{member.depth + 1}</td>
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

/**
 * Admin › Network: tree view (org chart) or list view (table). A member's details open in a drawer only when its
 * card / row is clicked.
 */
const AdminNetworkPage = () => {
  usePageTitle("Admin · Network");
  const [view, setView] = useState("tree");
  const [selectedId, setSelectedId] = useState(null);
  // undefined: closed; null: new top-level member; member object: placed under that member
  const [addUnder, setAddUnder] = useState(undefined);
  const { data: overviewData } = useGetNetworkOverview();
  const overview = overviewData?.data;
  const isAddOpen = addUnder !== undefined;

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
          <h1 className="text-[26px] font-semibold tracking-tight text-slate-900">Network</h1>
          <div role="tablist" aria-label="Network view" className="inline-flex rounded-xl bg-slate-100 p-1">
            {VIEWS.map(({ key, label }) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={view === key}
                onClick={() => setView(key)}
                className={`h-9 rounded-lg px-5 text-[13.5px] font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 ${
                  view === key ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to={FRONTEND_ROUTES.ADMIN_NETWORK_SETTINGS} className={LIGHT_BUTTON}>
            <Settings2 size={16} aria-hidden="true" /> Roles &amp; tags
          </Link>
          <button type="button" onClick={() => setAddUnder(null)} className={DARK_BUTTON}>
            <UserPlus size={16} aria-hidden="true" /> Add member
          </button>
        </div>
      </div>

      <div className="mb-5 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Members" value={overview?.members} />
        <Stat label="Top-level" value={overview?.topLevel} />
        <Stat label="Levels" value={overview ? (overview.members ? overview.maxDepth + 1 : 0) : undefined} />
        <Stat label="Roles" value={overview?.byRole.length} />
      </div>

      <div role="tabpanel">
        {view === "tree" ? <NetworkOrgChart selectedId={selectedId} onSelect={setSelectedId} /> : <MembersList selectedId={selectedId} onSelect={setSelectedId} />}
      </div>

      <MemberDrawer
        userId={selectedId}
        onClose={() => setSelectedId(null)}
        onSelect={setSelectedId}
        onRemoved={() => setSelectedId(null)}
        onAddUnder={(member) => setAddUnder(member)}
      />

      <AddMemberModal
        key={isAddOpen ? addUnder?.userId || "top-level" : "closed"}
        open={isAddOpen}
        defaultSponsor={addUnder || null}
        onClose={(newUserId) => {
          setAddUnder(undefined);
          if (newUserId) setSelectedId(newUserId);
        }}
      />
    </div>
  );
};

export default AdminNetworkPage;
