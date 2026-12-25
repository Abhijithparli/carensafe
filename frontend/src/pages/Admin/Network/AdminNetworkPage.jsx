import { useState } from "react";
import { Link } from "react-router-dom";
import { Settings2, UserPlus } from "lucide-react";
import { useGetNetworkOverview } from "../../../hooks/Admin/NetworkHooks";
import { usePageTitle } from "../../../hooks/common/usePageTitle";
import { FRONTEND_ROUTES } from "../../../constants/frontendRoutes";
import NetworkOrgChart from "../../../components/Admin/Network/NetworkOrgChart";
import MemberDrawer from "../../../components/Admin/Network/MemberDrawer";
import AddMemberModal from "../../../components/Admin/Network/AddMemberModal";
import MembersList from "../../../components/Admin/Network/MembersList";

const VIEWS = [
  { key: "tree", label: "Tree view" },
  { key: "list", label: "List view" },
];

const DARK_BUTTON =
  "inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 text-[13.5px] font-semibold text-white hover:bg-indigo-700 transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/30";
const LIGHT_BUTTON =
  "inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-[13.5px] font-semibold text-slate-700 no-underline hover:bg-slate-50 transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-slate-400/30";

const Stat = ({ label, value }) => (
  <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
    <p className="text-[12px] font-medium text-slate-500">{label}</p>
    <p className="mt-0.5 text-[20px] font-semibold text-slate-900">{value ?? "—"}</p>
  </div>
);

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
  // The drawer's "View in list": { member, levels, at } starts the list view on that member's downline
  const [listFocus, setListFocus] = useState(null);
  const { data: overviewData } = useGetNetworkOverview();
  const overview = overviewData?.data;
  const isAddOpen = addUnder !== undefined;

  return (
    <div className="mx-auto max-w-7xl p-4 sm:p-6">
      <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
          <h1 className="text-[24px] font-bold leading-tight tracking-tight text-slate-900">Network</h1>
          <div role="tablist" aria-label="Network view" className="inline-flex rounded-xl bg-slate-100 p-1">
            {VIEWS.map(({ key, label }) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={view === key}
                onClick={() => {
                  setView(key);
                  if (key === "tree") setListFocus(null);
                }}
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
        {view === "tree" ? <NetworkOrgChart selectedId={selectedId} onSelect={setSelectedId} /> : (
          <MembersList key={listFocus ? `${listFocus.member.userId}-${listFocus.levels}-${listFocus.at}` : "all"} selectedId={selectedId} onSelect={setSelectedId} initialDownline={listFocus} />
        )}
      </div>

      <MemberDrawer
        userId={selectedId}
        onClose={() => setSelectedId(null)}
        onSelect={setSelectedId}
        onRemoved={() => setSelectedId(null)}
        onAddUnder={(member) => setAddUnder(member)}
        onShowDownline={(member, levels) => {
          setListFocus({ member, levels, at: Date.now() });
          setView("list");
          setSelectedId(null);
        }}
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
