import { Network } from "lucide-react";
import { MemberAvatar, RoleBadge } from "../Network/networkUi";
import { memberName } from "../Network/networkStyles";
import { formatPaise } from "../../../utils/wallet";
import { ADMIN_CARD } from "./adminOrderStyles";

const count = (value, one, many) => `${(value || 0).toLocaleString("en-IN")} ${value === 1 ? one : many}`;

// What a member is to the buyer. `above`: how many levels above the buyer (0 = the buyer)
const relationOf = (above, isTop) => {
  if (above === 0) return "Buyer";
  const relation = above === 1 ? "Direct sponsor" : `${above} levels above`;
  return isTop ? `${relation} · top of the network` : relation;
};

const HierarchyRow = ({ member, above, isTop, earnedPaise, onAdjust }) => {
  const isBuyer = above === 0;
  return (
    <li className="relative flex gap-3 pb-3 last:pb-0">
      {/* Line down to the next member; the buyer is the end of the chain */}
      {!isBuyer && <span aria-hidden="true" className="absolute bottom-0 left-[17px] top-9 w-0.5 bg-slate-200" />}
      <MemberAvatar member={member} size="h-9 w-9 text-[13px]" />
      <div
        className={`flex min-w-0 flex-1 flex-wrap items-start justify-between gap-x-4 gap-y-2 rounded-xl border px-3.5 py-2.5 ${
          isBuyer ? "border-indigo-200 bg-indigo-50/60" : "border-slate-200 bg-white"
        }`}
      >
        <div className="min-w-0">
          <p className="text-[11.5px] font-semibold text-slate-500">{relationOf(above, isTop)}</p>
          <p className="mt-0.5 flex flex-wrap items-center gap-1.5 break-words text-[13.5px] font-semibold text-slate-800">
            {memberName(member)} <RoleBadge role={member.role} />
            {member.isBlocked && <span className="rounded-md bg-rose-50 px-1.5 py-0.5 text-[11px] font-bold text-rose-700">Blocked</span>}
          </p>
          <p className="mt-0.5 break-all text-[12px] text-slate-500">{[member.phone, member.email].filter(Boolean).join(" · ")}</p>
          <p className="text-[12px] text-slate-500">
            {count(member.directCount, "direct member", "direct members")} · {count(member.downlineCount, "person", "people")} in team
          </p>
        </div>
        <div className="flex items-center gap-3">
          <p className="text-[11.5px] text-slate-500">
            From this order
            <span className={`block text-[14px] font-bold tabular-nums ${earnedPaise < 0 ? "text-rose-600" : "text-slate-800"}`}>{formatPaise(earnedPaise)}</span>
          </p>
          <button
            type="button"
            onClick={() => onAdjust(member)}
            aria-label={`Adjust ${memberName(member)}'s bonus`}
            className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-[12.5px] font-semibold text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            Adjust
          </button>
        </div>
      </div>
    </li>
  );
};

/**
 * Admin › Order: the buyer's chain in the network, from the top member down to the buyer, as it is today.
 * upline: direct sponsor first (as the API returns it); earnedBy(userId): their paise from this order.
 */
const OrderHierarchyCard = ({ inNetwork, buyer, upline, earnedBy, onAdjust }) => (
  <section className={`${ADMIN_CARD} p-5`}>
    <h2 className="flex items-center gap-2 text-[16px] font-bold text-slate-800">
      <Network size={17} aria-hidden="true" className="text-indigo-600" /> Network hierarchy
    </h2>
    {!inNetwork ? (
      <p className="mt-2 text-[13px] text-slate-500">This customer isn&apos;t in the network, so nobody is above them.</p>
    ) : (
      <>
        <p className="mt-1 text-[12.5px] text-slate-500">
          {upline.length > 0 ? "From the top of the network down to the buyer, as it is today." : "The buyer is at the top level: nobody is above them."}
        </p>
        <ol className="mt-4">
          {[buyer, ...upline]
            .map((member, above) => (
              <HierarchyRow
                key={member.userId}
                member={member}
                above={above}
                isTop={above === upline.length}
                earnedPaise={earnedBy(member.userId)}
                onAdjust={onAdjust}
              />
            ))
            .reverse()}
        </ol>
      </>
    )}
  </section>
);

export default OrderHierarchyCard;
