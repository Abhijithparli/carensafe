import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronRight, LayoutDashboard } from "lucide-react";
import { FOCUS_RING } from "../../constants/customerTheme";
import { memberDashboardPath } from "../../constants/frontendRoutes";
import { roleStyle } from "../Admin/Network/networkStyles";

const name = (member) => [member.firstName, member.lastName].filter(Boolean).join(" ") || "Member";

// Flat downline (tree order, each with parentId) → nested children of `rootId`
const buildTree = (members, rootId) => {
  const byParent = new Map();
  members.forEach((member) => {
    if (!byParent.has(member.parentId)) byParent.set(member.parentId, []);
    byParent.get(member.parentId).push(member);
  });
  const attach = (parentId) => (byParent.get(parentId) || []).map((member) => ({ ...member, children: attach(member.userId) }));
  return attach(rootId);
};

const Node = ({ member, level }) => {
  // The first two levels start open
  const [open, setOpen] = useState(level < 2);
  const hasChildren = member.children.length > 0;

  return (
    <li role="treeitem" aria-expanded={hasChildren ? open : undefined}>
      <div className="flex items-center gap-2 rounded-2xl px-2 py-2 hover:bg-brand-50">
        {hasChildren ? (
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-label={`${open ? "Collapse" : "Expand"} ${name(member)}`}
            className={`inline-flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full text-ink-faint hover:bg-white hover:text-brand-600 ${FOCUS_RING}`}
          >
            <ChevronRight size={16} aria-hidden="true" className={`transition-transform ${open ? "rotate-90" : ""}`} />
          </button>
        ) : (
          <span className="h-8 w-8 flex-shrink-0" aria-hidden="true" />
        )}
        {member.avatarUrl ? (
          <img src={member.avatarUrl} alt="" className="h-9 w-9 flex-shrink-0 rounded-full border border-line object-cover" />
        ) : (
          <span aria-hidden="true" className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-iris-600 to-brand-500 text-[13px] font-bold text-white">
            {(member.firstName?.[0] || "?").toUpperCase()}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <Link
            to={memberDashboardPath(member.userId)}
            className={`block w-fit max-w-full truncate rounded-md text-[14px] font-bold text-ink hover:text-brand-600 hover:underline underline-offset-2 ${FOCUS_RING}`}
          >
            {name(member)}
          </Link>
          <p className="flex flex-wrap items-center gap-x-2 text-[12px] text-ink-soft">
            <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
              <span aria-hidden="true" className={`h-2 w-2 rounded-full ${roleStyle(member.role).dot}`} />
              {member.role?.name}
            </span>
            {member.downlineCount > 0 && <span>· team of {member.downlineCount}</span>}
            {member.tags?.map((tag) => (
              <span key={tag._id} className="rounded-full bg-lavender px-2 py-0.5 text-[10.5px] font-bold text-ink-soft">
                {tag.name}
              </span>
            ))}
          </p>
        </div>
        <Link
          to={memberDashboardPath(member.userId)}
          aria-label={`Open ${name(member)}'s dashboard`}
          title="Open dashboard"
          className={`inline-flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full text-ink-faint hover:bg-white hover:text-brand-600 ${FOCUS_RING}`}
        >
          <LayoutDashboard size={16} aria-hidden="true" />
        </Link>
      </div>
      {open && hasChildren && (
        <ul role="group" className="ml-6 border-l-2 border-line pl-2 sm:ml-8">
          {member.children.map((child) => (
            <Node key={child.userId} member={child} level={level + 1} />
          ))}
        </ul>
      )}
    </li>
  );
};

// A member's downline as a collapsible tree (read-only); names open that member's dashboard
const DownlineTree = ({ members, rootId }) => {
  const tree = useMemo(() => buildTree(members, rootId), [members, rootId]);
  return (
    <ul role="tree" aria-label="My network" className="flex flex-col gap-0.5">
      {tree.map((member) => (
        <Node key={member.userId} member={member} level={0} />
      ))}
    </ul>
  );
};

export default DownlineTree;
