import { useState } from "react";
import { ChevronRight, Loader2 } from "lucide-react";
import { useGetNetworkChildren } from "../../../hooks/Admin/NetworkHooks";
import { MemberAvatar, RoleBadge } from "./networkUi";
import { memberName } from "./networkStyles";

/**
 * One member in the admin tree. Children load the first time the node is opened (one request per level), so even
 * a large network opens instantly. Indentation comes from the nesting itself.
 */
const NetworkTreeNode = ({ member, selectedId, onSelect, defaultOpen = false }) => {
  const [open, setOpen] = useState(defaultOpen);
  const hasChildren = member.directCount > 0;
  const { data, isLoading, isError } = useGetNetworkChildren(member.userId, open && hasChildren);
  const children = data?.data || [];
  const isSelected = selectedId === member.userId;

  return (
    <li role="treeitem" aria-expanded={hasChildren ? open : undefined} aria-selected={isSelected}>
      <div
        className={`group flex items-center gap-2 rounded-xl px-2 py-1.5 transition-colors ${
          isSelected ? "bg-indigo-50 ring-1 ring-indigo-200" : "hover:bg-slate-50"
        }`}
      >
        {hasChildren ? (
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-label={`${open ? "Collapse" : "Expand"} ${memberName(member)}`}
            className="inline-flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-white hover:text-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            <ChevronRight size={16} aria-hidden="true" className={`transition-transform ${open ? "rotate-90" : ""}`} />
          </button>
        ) : (
          <span className="h-7 w-7 flex-shrink-0" aria-hidden="true" />
        )}

        <button
          type="button"
          onClick={() => onSelect(member.userId)}
          className="flex min-w-0 flex-1 items-center gap-2.5 rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          <MemberAvatar member={member} />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[13.5px] font-bold text-slate-800">
              {memberName(member)}
              {member.isBlocked && <span className="ml-1.5 text-[11px] font-bold text-rose-500">Blocked</span>}
            </span>
            <span className="mt-0.5 flex flex-wrap items-center gap-1.5">
              <RoleBadge role={member.role} />
              {member.downlineCount > 0 && (
                <span className="text-[11px] font-semibold text-slate-400">
                  {member.directCount} direct · {member.downlineCount} total
                </span>
              )}
            </span>
          </span>
        </button>
      </div>

      {open && hasChildren && (
        <ul role="group" className="ml-[22px] border-l border-slate-100 pl-2">
          {isLoading && (
            <li className="flex items-center gap-2 px-2 py-2 text-[12px] text-slate-400">
              <Loader2 size={14} className="animate-spin" aria-hidden="true" /> Loading…
            </li>
          )}
          {isError && <li className="px-2 py-2 text-[12px] font-semibold text-rose-500">Couldn't load this level.</li>}
          {children.map((child) => (
            <NetworkTreeNode key={child.userId} member={child} selectedId={selectedId} onSelect={onSelect} />
          ))}
        </ul>
      )}
    </li>
  );
};

export default NetworkTreeNode;
