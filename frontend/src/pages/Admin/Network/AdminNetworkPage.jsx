import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Loader2, Network, Search, Settings2, UserPlus } from "lucide-react";
import { useGetNetworkChildren, useGetNetworkMember, useGetNetworkOverview, useSearchNetworkMembers } from "../../../hooks/Admin/NetworkHooks";
import { usePageTitle } from "../../../hooks/common/usePageTitle";
import { FRONTEND_ROUTES } from "../../../constants/frontendRoutes";
import NetworkTreeNode from "../../../components/Admin/Network/NetworkTreeNode";
import MemberDetailPanel from "../../../components/Admin/Network/MemberDetailPanel";
import AddMemberModal from "../../../components/Admin/Network/AddMemberModal";
import { MemberAvatar, RoleBadge } from "../../../components/Admin/Network/networkUi";
import { memberName } from "../../../components/Admin/Network/networkStyles";
import { ADMIN_CARD, ADMIN_INPUT, ADMIN_PRIMARY_BUTTON, ADMIN_SECONDARY_BUTTON } from "../../../components/Admin/Orders/adminOrderStyles";

const StatCard = ({ label, value }) => (
  <div className={`${ADMIN_CARD} px-4 py-3`}>
    <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">{label}</p>
    <p className="mt-1 text-[22px] font-extrabold text-slate-800">{value ?? "—"}</p>
  </div>
);

// The forest's top-level members; each node loads its own children when opened
const NetworkTree = ({ selectedId, onSelect }) => {
  const { data, isLoading, isError, refetch } = useGetNetworkChildren(null);
  const roots = data?.data || [];

  if (isLoading) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 size={28} className="animate-spin text-indigo-600" aria-label="Loading network" />
      </div>
    );
  }
  if (isError) {
    return (
      <div className="py-12 text-center">
        <p className="font-bold text-rose-500">Couldn't load the network.</p>
        <button type="button" onClick={() => refetch()} className={`${ADMIN_SECONDARY_BUTTON} mt-3`}>
          Retry
        </button>
      </div>
    );
  }
  if (roots.length === 0) {
    return (
      <div className="flex flex-col items-center py-16 text-center">
        <Network size={36} className="text-slate-300" aria-hidden="true" />
        <p className="mt-3 font-bold text-slate-700">No members yet</p>
        <p className="mt-1 text-[13px] text-slate-400">Create roles first, then add the first member.</p>
      </div>
    );
  }
  return (
    <ul role="tree" aria-label="Network" className="flex flex-col gap-0.5">
      {roots.map((member) => (
        <NetworkTreeNode key={member.userId} member={member} selectedId={selectedId} onSelect={onSelect} defaultOpen={roots.length === 1} />
      ))}
    </ul>
  );
};

// Flat search results (find anyone without expanding the tree)
const SearchResults = ({ search, onSelect, selectedId }) => {
  const { data, isFetching } = useSearchNetworkMembers({ search, page: 1, limit: 20 });
  const members = data?.data || [];
  if (isFetching && members.length === 0) {
    return (
      <div className="flex justify-center py-10">
        <Loader2 size={24} className="animate-spin text-indigo-600" aria-label="Searching" />
      </div>
    );
  }
  if (members.length === 0) return <p className="py-10 text-center text-[13px] text-slate-400">No members match "{search}".</p>;
  return (
    <ul className="flex flex-col gap-0.5">
      {members.map((member) => (
        <li key={member.userId}>
          <button
            type="button"
            onClick={() => onSelect(member.userId)}
            className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
              selectedId === member.userId ? "bg-indigo-50 ring-1 ring-indigo-200" : "hover:bg-slate-50"
            }`}
          >
            <MemberAvatar member={member} />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[13.5px] font-bold text-slate-800">{memberName(member)}</span>
              <span className="block truncate text-[12px] text-slate-400">
                {member.email} · level {member.depth + 1}
              </span>
            </span>
            <RoleBadge role={member.role} />
          </button>
        </li>
      ))}
    </ul>
  );
};

const AdminNetworkPage = () => {
  usePageTitle("Admin · Network");
  const [selectedId, setSelectedId] = useState(null);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [term, setTerm] = useState("");
  const [search, setSearch] = useState("");
  const { data: overviewData } = useGetNetworkOverview();
  const overview = overviewData?.data;
  // The selected member becomes the default sponsor of a new member
  const { data: selectedData } = useGetNetworkMember(selectedId);

  useEffect(() => {
    const timer = setTimeout(() => setSearch(term.trim()), 400);
    return () => clearTimeout(timer);
  }, [term]);

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800">Network</h1>
          <p className="mt-1 text-[13px] text-slate-500">Members, sponsors and roles of the distribution network.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to={FRONTEND_ROUTES.ADMIN_NETWORK_SETTINGS} className={`${ADMIN_SECONDARY_BUTTON} no-underline`}>
            <Settings2 size={16} aria-hidden="true" /> Roles &amp; tags
          </Link>
          <button type="button" onClick={() => setIsAddOpen(true)} className={ADMIN_PRIMARY_BUTTON}>
            <UserPlus size={16} aria-hidden="true" /> Add member
          </button>
        </div>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard label="Members" value={overview?.members} />
        <StatCard label="Top-level" value={overview?.topLevel} />
        <StatCard label="Deepest level" value={overview ? overview.maxDepth + 1 : undefined} />
        <StatCard label="Roles" value={overview?.byRole.length} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_420px] lg:items-start">
        <div className={`${ADMIN_CARD} p-4`}>
          <div className="relative mb-3">
            <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              placeholder="Find a member by name, email or phone"
              aria-label="Find a member"
              className={`${ADMIN_INPUT} pl-10`}
            />
          </div>
          <div className="max-h-[70vh] overflow-y-auto pr-1">
            {search ? (
              <SearchResults search={search} onSelect={setSelectedId} selectedId={selectedId} />
            ) : (
              <NetworkTree selectedId={selectedId} onSelect={setSelectedId} />
            )}
          </div>
        </div>

        <div className="lg:sticky lg:top-6">
          <MemberDetailPanel userId={selectedId} onSelect={setSelectedId} onRemoved={() => setSelectedId(null)} />
        </div>
      </div>

      <AddMemberModal
        key={isAddOpen ? selectedId || "new" : "closed"}
        open={isAddOpen}
        defaultSponsor={selectedId ? selectedData?.data : null}
        onClose={(newUserId) => {
          setIsAddOpen(false);
          if (newUserId) setSelectedId(newUserId);
        }}
      />
    </div>
  );
};

export default AdminNetworkPage;
