import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ChevronDown, ChevronsDownUp, ChevronUp, Loader2, Maximize, Minus, Network, Plus } from "lucide-react";
import { useGetNetworkChildren, useGetNetworkRoles } from "../../../hooks/Admin/NetworkHooks";
import { TAG_STYLES, initials, memberName, roleCode, roleStyle } from "./networkStyles";

// Zoom steps (CSS zoom keeps the scroll area in step with the visible size)
const ZOOMS = [
  { value: 50, className: "[zoom:0.5]" },
  { value: 65, className: "[zoom:0.65]" },
  { value: 80, className: "[zoom:0.8]" },
  { value: 90, className: "[zoom:0.9]" },
  { value: 100, className: "[zoom:1]" },
  { value: 120, className: "[zoom:1.2]" },
];
const DEFAULT_ZOOM = 3; // 90%
// Levels shown when the tree opens: top-level members and their direct members start expanded (levels 1–3 visible)
const DEFAULT_OPEN_DEPTH = 2;

const LINE = "border-slate-300";

// Small arrowhead at the end of a connector, pointing down into a card
const Arrow = () => (
  <span aria-hidden="true" className="h-0 w-0 border-x-[4px] border-t-[5px] border-x-transparent border-t-slate-400" />
);

// ── Connectors ───────────────────────────────────────────────────────────────────────────────────────────

/**
 * One child under a parent: square elbow from the sibling bar down to the child (arrow at the end). Siblings sit
 * side by side without a gap, so the bar pieces join into one straight line.
 */
const ChildSlot = ({ isFirst, isLast, children }) => {
  const only = isFirst && isLast;
  return (
    <li role="none" className="relative flex flex-col items-center px-4 pt-0">
      {!only && !isFirst && <span aria-hidden="true" className={`absolute left-0 right-1/2 top-0 border-t ${LINE}`} />}
      {!only && !isLast && <span aria-hidden="true" className={`absolute left-1/2 right-0 top-0 border-t ${LINE}`} />}
      <span aria-hidden="true" className={`h-6 border-l ${LINE}`} />
      <Arrow />
      {children}
    </li>
  );
};

const ChildRow = ({ members, selectedId, onSelect, openDepth }) => (
  <ul role="group" className="flex items-start justify-center">
    {members.map((member, index) => (
      <ChildSlot key={member.userId} isFirst={index === 0} isLast={index === members.length - 1}>
        <OrgNode member={member} selectedId={selectedId} onSelect={onSelect} openDepth={openDepth} />
      </ChildSlot>
    ))}
  </ul>
);

// ── Card ─────────────────────────────────────────────────────────────────────────────────────────────────

const StatRow = ({ label, value }) => (
  <li className="flex items-center justify-between py-1 text-[11px] text-slate-500">
    {label}
    <span className="inline-flex h-4 min-w-4 items-center justify-center rounded border border-slate-200 bg-white px-1 text-[10px] font-semibold text-slate-600">
      {value}
    </span>
  </li>
);

/**
 * A member card: avatar + role code, name, "role · team" line, then More (inline counts) and View (opens the
 * details drawer). Clicking anywhere on the card opens the details too; View is the keyboard / screen reader control.
 */
const MemberCard = ({ member, isSelected, onSelect }) => {
  const [showMore, setShowMore] = useState(false);
  const style = roleStyle(member.role);
  return (
    <div
      onClick={() => onSelect(member.userId)}
      className={`relative w-[210px] cursor-pointer overflow-hidden rounded-xl bg-white p-3 pt-4 text-left transition-shadow hover:shadow-[0_6px_20px_-6px_rgba(15,23,42,0.18)] ${
        isSelected ? "border-2 border-slate-900 p-[11px] pt-[15px]" : member.isBlocked ? "border border-rose-200" : "border border-slate-200"
      }`}
    >
      {/* Role colour bar */}
      <span aria-hidden="true" className={`absolute inset-x-0 top-0 h-1 ${style.bar}`} />
      <div className="flex items-center gap-2">
        {member.avatarUrl ? (
          <img src={member.avatarUrl} alt="" className="h-8 w-8 rounded-lg object-cover" />
        ) : (
          <span aria-hidden="true" className={`flex h-8 w-8 items-center justify-center rounded-lg text-[11px] font-bold ${style.avatar}`}>
            {initials(member)}
          </span>
        )}
        <span className={`rounded-md border px-1.5 py-0.5 text-[10px] font-semibold tracking-wide ${style.chip}`} title={member.role?.name}>
          {roleCode(member.role?.name)}
        </span>
        {member.isBlocked && <span className="ml-auto text-[10px] font-bold text-rose-500">Blocked</span>}
      </div>

      <p className="mt-2.5 truncate text-[12.5px] font-bold text-slate-900">{memberName(member)}</p>
      <p className="mt-0.5 truncate text-[11px] text-slate-500">
        <span className={`font-semibold ${style.text}`}>{member.role?.name}</span> · {member.downlineCount > 0 ? `Team ${member.downlineCount}` : "No team yet"}
      </p>

      {showMore && (
        <ul className="mt-2 border-t border-dashed border-slate-200 pt-1.5">
          <StatRow label="Direct members" value={member.directCount} />
          <StatRow label="Whole team" value={member.downlineCount} />
          <StatRow label="Level" value={member.depth + 1} />
          {member.tags?.length > 0 && (
            <li className="flex flex-wrap gap-1 pt-1">
              {member.tags.map((tag) => (
                <span key={tag._id} className={`rounded border px-1.5 py-px text-[10px] font-semibold ${TAG_STYLES[tag.color] || TAG_STYLES.slate}`}>
                  {tag.name}
                </span>
              ))}
            </li>
          )}
        </ul>
      )}

      <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-dashed border-slate-200 pt-2">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setShowMore((value) => !value);
          }}
          aria-expanded={showMore}
          className="inline-flex items-center gap-1 rounded-md px-1 py-0.5 text-[11px] font-semibold text-slate-600 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
        >
          {showMore ? <ChevronUp size={12} aria-hidden="true" /> : <ChevronDown size={12} aria-hidden="true" />}
          {showMore ? "Less" : "More"}
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSelect(member.userId);
          }}
          aria-label={`View ${memberName(member)}`}
          className="rounded-md bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
        >
          View member
        </button>
      </div>
    </div>
  );
};

// ── Node ─────────────────────────────────────────────────────────────────────────────────────────────────

// A card with its ⊕ / ⊖ toggle; direct members load the first time the branch opens
// openDepth: members above this depth start expanded (0 = everything collapsed)
const OrgNode = ({ member, selectedId, onSelect, openDepth }) => {
  const [open, setOpen] = useState(member.depth < openDepth);
  const hasChildren = member.directCount > 0;
  const { data, isLoading, isError } = useGetNetworkChildren(member.userId, open && hasChildren);
  const children = data?.data || [];

  return (
    <div role="treeitem" aria-expanded={hasChildren ? open : undefined} aria-selected={selectedId === member.userId} className="flex flex-col items-center">
      <MemberCard member={member} isSelected={selectedId === member.userId} onSelect={onSelect} />

      {hasChildren && (
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-label={`${open ? "Collapse" : "Expand"} ${memberName(member)}'s ${member.directCount} direct member${member.directCount === 1 ? "" : "s"}`}
          title={`${member.directCount} direct member${member.directCount === 1 ? "" : "s"}`}
          className={`relative z-10 -mt-2.5 flex h-5 w-5 items-center justify-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 ${
            open ? "border-slate-900 bg-slate-900 text-white" : "border-slate-300 bg-white text-slate-700 hover:border-slate-900"
          }`}
        >
          {open ? <Minus size={11} strokeWidth={3} aria-hidden="true" /> : <Plus size={11} strokeWidth={3} aria-hidden="true" />}
        </button>
      )}

      {open && hasChildren && (
        <>
          <span aria-hidden="true" className={`h-5 border-l ${LINE}`} />
          {isLoading ? (
            <Loader2 size={16} className="animate-spin text-slate-400" aria-label="Loading members" />
          ) : isError ? (
            <p className="text-[11px] font-semibold text-rose-500">Couldn't load this level.</p>
          ) : (
            <ChildRow members={children} selectedId={selectedId} onSelect={onSelect} openDepth={openDepth} />
          )}
        </>
      )}
    </div>
  );
};

// ── Canvas ───────────────────────────────────────────────────────────────────────────────────────────────

const ToolButton = ({ label, onClick, disabled, children }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    aria-label={label}
    title={label}
    className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
  >
    {children}
  </button>
);

/**
 * The network as a top-down org chart on a light canvas: every top-level member under a "Network" root, branches
 * opened with ⊕ / ⊖. Clicking a card calls onSelect(userId). Zoom: bottom toolbar (dropdown) or the slider on the
 * right; the canvas scrolls both ways.
 */
const NetworkOrgChart = ({ selectedId, onSelect }) => {
  const { data, isLoading, isError, refetch } = useGetNetworkChildren(null);
  const { data: rolesData } = useGetNetworkRoles();
  const roles = rolesData?.data || [];
  const [zoom, setZoom] = useState(DEFAULT_ZOOM);
  // Changing it remounts the tree, so every branch starts again from openDepth
  const [resetKey, setResetKey] = useState(0);
  // How many levels open when the tree (re)mounts: the default view, or 0 after "Collapse all"
  const [openDepth, setOpenDepth] = useState(DEFAULT_OPEN_DEPTH);
  const remount = (depth) => {
    setOpenDepth(depth);
    setResetKey((key) => key + 1);
  };
  const scrollRef = useRef(null);
  const treeRef = useRef(null);
  // The current zoom for the resize observer (kept in sync after every render, not during it)
  const zoomRef = useRef(zoom);
  useLayoutEffect(() => {
    zoomRef.current = zoom;
  }, [zoom]);
  // "Auto view": true when the tree (re)opens, until the admin scrolls, drags or zooms. While it's on, the view
  // keeps fitting the tree to the canvas width (largest zoom step that fits, never above the default) and centred,
  // as the default levels load in and widen the tree.
  const autoViewRef = useRef(true);
  const roots = data?.data || [];
  const hasTree = !isLoading && !isError && roots.length > 0;

  const center = () => {
    const el = scrollRef.current;
    if (el) el.scrollLeft = Math.max(0, (el.scrollWidth - el.clientWidth) / 2);
  };

  // Largest zoom step (up to the default) at which the whole tree fits the canvas width; the smallest otherwise
  const fitZoom = () => {
    const el = scrollRef.current;
    if (!el) return;
    const naturalWidth = el.scrollWidth / (ZOOMS[zoomRef.current].value / 100);
    let best = 0;
    for (let index = DEFAULT_ZOOM; index >= 0; index--) {
      if ((naturalWidth * ZOOMS[index].value) / 100 <= el.clientWidth) {
        best = index;
        break;
      }
    }
    if (best !== zoomRef.current) setZoom(best);
  };

  const autoView = () => {
    if (!autoViewRef.current) return;
    fitZoom();
    center();
  };

  // The tree (re)opens: auto view on again ("collapse all" / "reset view" remount it)
  useLayoutEffect(() => {
    autoViewRef.current = true;
    if (hasTree) autoView();
    // autoView reads refs only
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasTree, resetKey]);

  // Any zoom change keeps the view centred
  useLayoutEffect(() => {
    if (hasTree) center();
  }, [hasTree, zoom]);

  // Branches load in and the tree grows: fit + centre again while auto view is on
  useEffect(() => {
    const tree = treeRef.current;
    if (!hasTree || !tree || typeof ResizeObserver === "undefined") return undefined;
    const observer = new ResizeObserver(() => autoView());
    observer.observe(tree);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasTree, resetKey]);

  // The admin takes over (scroll, drag, keys, manual zoom): auto view stops
  const stopAutoView = () => {
    autoViewRef.current = false;
  };
  const zoomTo = (index) => {
    stopAutoView();
    setZoom(index);
  };

  let body;
  if (isLoading) {
    body = (
      <div className="flex h-full items-center justify-center">
        <Loader2 size={28} className="animate-spin text-slate-400" aria-label="Loading network" />
      </div>
    );
  } else if (isError) {
    body = (
      <div className="flex h-full flex-col items-center justify-center">
        <p className="font-bold text-rose-500">Couldn't load the network.</p>
        <button type="button" onClick={() => refetch()} className="mt-3 rounded-lg bg-white px-4 py-2 text-[13px] font-semibold text-slate-700 shadow-sm hover:bg-slate-50">
          Retry
        </button>
      </div>
    );
  } else if (roots.length === 0) {
    body = (
      <div className="flex h-full flex-col items-center justify-center text-center">
        <Network size={36} className="text-slate-300" aria-hidden="true" />
        <p className="mt-3 font-bold text-slate-700">No members yet</p>
        <p className="mt-1 text-[13px] text-slate-500">Create roles first, then add the first member.</p>
      </div>
    );
  } else {
    body = (
      <div ref={treeRef} key={resetKey} role="tree" aria-label="Network" className={`inline-flex min-w-full flex-col items-center px-10 pb-28 pt-10 ${ZOOMS[zoom].className}`}>
        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-sm">
          <span aria-hidden="true" className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-900 text-white">
            <Network size={14} />
          </span>
          <span>
            <span className="block text-[12.5px] font-bold text-slate-900">Network</span>
            <span className="block text-[11px] text-slate-500">{roots.length} top-level member{roots.length === 1 ? "" : "s"}</span>
          </span>
        </div>
        <span aria-hidden="true" className={`h-5 border-l ${LINE}`} />
        <ChildRow members={roots} selectedId={selectedId} onSelect={onSelect} openDepth={openDepth} />
      </div>
    );
  }

  return (
    <div className="flex h-[72vh] min-h-[480px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-[#f4f5f7]">
      {/* Role colour legend: its own strip above the canvas (wraps), so it never covers a card however many roles exist */}
      {hasTree && roles.length > 0 && (
        <ul aria-label="Role colours" className="flex flex-shrink-0 flex-wrap items-center gap-x-4 gap-y-1.5 border-b border-slate-200 bg-white px-4 py-2.5">
          {roles.map((role) => (
            <li key={role._id} className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-slate-600">
              <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-full ${roleStyle(role).dot}`} />
              {role.name}
            </li>
          ))}
        </ul>
      )}

      {/* Canvas: the tree scrolls here; the toolbar and slider float over its bottom edge */}
      <div className="relative min-h-0 flex-1">
        <div
          ref={scrollRef}
          onWheel={stopAutoView}
          onPointerDown={stopAutoView}
          onKeyDown={stopAutoView}
          className="absolute inset-0 overflow-auto"
        >
          {body}
        </div>

        {hasTree && (
          <>
            {/* Bottom toolbar: collapse all, reset, zoom dropdown */}
            <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 shadow-[0_4px_16px_-6px_rgba(15,23,42,0.2)]">
              <ToolButton label="Collapse all" onClick={() => remount(0)}>
                <ChevronsDownUp size={16} aria-hidden="true" />
              </ToolButton>
              <ToolButton
                label="Reset view (3 levels, fit to screen)"
                onClick={() => {
                  // Back to the opening view: default levels, fitted and centred (auto view turns on with the remount)
                  setZoom(DEFAULT_ZOOM);
                  remount(DEFAULT_OPEN_DEPTH);
                }}
              >
                <Maximize size={15} aria-hidden="true" />
              </ToolButton>
              <label className="relative">
                <span className="sr-only">Zoom</span>
                <select
                  value={zoom}
                  onChange={(e) => zoomTo(Number(e.target.value))}
                  className="h-8 cursor-pointer appearance-none rounded-lg border border-slate-200 bg-white pl-3 pr-7 text-[12.5px] font-semibold text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
                >
                  {ZOOMS.map((step, index) => (
                    <option key={step.value} value={index}>
                      {step.value}%
                    </option>
                  ))}
                </select>
                <ChevronDown size={13} aria-hidden="true" className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-slate-500" />
              </label>
            </div>

            {/* Right: vertical zoom slider (from sm; phones use the dropdown) */}
            <div className="absolute bottom-4 right-4 hidden sm:flex flex-col items-center gap-2 rounded-full border border-slate-200 bg-white px-1.5 py-2 shadow-[0_4px_16px_-6px_rgba(15,23,42,0.2)]">
              <button
                type="button"
                onClick={() => zoomTo(Math.min(ZOOMS.length - 1, zoom + 1))}
                disabled={zoom === ZOOMS.length - 1}
                aria-label="Zoom in"
                className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-500 text-white hover:bg-slate-700 disabled:opacity-40"
              >
                <Plus size={13} strokeWidth={3} aria-hidden="true" />
              </button>
              <input
                type="range"
                min={0}
                max={ZOOMS.length - 1}
                step={1}
                value={zoom}
                onChange={(e) => zoomTo(Number(e.target.value))}
                aria-label="Zoom level"
                aria-valuetext={`${ZOOMS[zoom].value}%`}
                className="h-28 w-4 cursor-pointer accent-slate-900 [direction:rtl] [writing-mode:vertical-lr]"
              />
              <button
                type="button"
                onClick={() => zoomTo(Math.max(0, zoom - 1))}
                disabled={zoom === 0}
                aria-label="Zoom out"
                className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-500 text-white hover:bg-slate-700 disabled:opacity-40"
              >
                <Minus size={13} strokeWidth={3} aria-hidden="true" />
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default NetworkOrgChart;
