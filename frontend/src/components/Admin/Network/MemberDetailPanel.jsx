import { useState } from "react";
import toast from "react-hot-toast";
import { ChevronRight, Gift, Loader2, Mail, MoveRight, Phone, Trash2, UserX } from "lucide-react";
import ConfirmDialog from "../../common/ConfirmDialog";
import {
  useChangeMemberRole,
  useGetNetworkMember,
  useGetNetworkRoles,
  useGetNetworkTags,
  useMoveMember,
  useRemoveMember,
  useSetMemberTags,
} from "../../../hooks/Admin/NetworkHooks";
import { getErrorMessage } from "../../../utils/errorMessage";
import { formatDate } from "../../../utils/date";
import { ADMIN_CARD, ADMIN_INPUT, ADMIN_LABEL, ADMIN_PRIMARY_BUTTON, ADMIN_SECONDARY_BUTTON } from "../Orders/adminOrderStyles";
import MemberPicker from "./MemberPicker";
import { MemberAvatar, RoleBadge, TagBadge } from "./networkUi";
import { TAG_STYLES, memberName } from "./networkStyles";

const Stat = ({ label, value }) => (
  <div className="rounded-xl bg-slate-50 px-3 py-2.5">
    <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">{label}</p>
    <p className="mt-0.5 text-[18px] font-extrabold text-slate-800">{value}</p>
  </div>
);

const Section = ({ title, children }) => (
  <section className="border-t border-slate-100 pt-4">
    <h3 className={`${ADMIN_LABEL} mb-2.5`}>{title}</h3>
    {children}
  </section>
);

// Editing state lives here, keyed by the member, so switching members starts fresh
const MemberEditor = ({ member, onSelect, onRemoved }) => {
  const { data: rolesData } = useGetNetworkRoles();
  const { data: tagsData } = useGetNetworkTags();
  const roles = rolesData?.data || [];
  const tags = tagsData?.data || [];

  const changeRole = useChangeMemberRole();
  const setTags = useSetMemberTags();
  const move = useMoveMember();
  const remove = useRemoveMember();

  const [roleId, setRoleId] = useState(member.role._id);
  const [tagIds, setTagIds] = useState(member.tags.map((tag) => tag._id));
  const [newSponsor, setNewSponsor] = useState(null);
  const [moveToTop, setMoveToTop] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState(false);

  const sponsor = member.upline[member.upline.length - 1];
  const tagsChanged = [...tagIds].sort().join() !== member.tags.map((tag) => tag._id).sort().join();
  const onError = (fallback) => (error) => toast.error(getErrorMessage(error, fallback));

  const toggleTag = (tagId) =>
    setTagIds((current) => (current.includes(tagId) ? current.filter((id) => id !== tagId) : [...current, tagId]));

  const submitMove = () =>
    move.mutate(
      { userId: member.userId, parentId: moveToTop ? null : newSponsor?.userId },
      {
        onSuccess: () => {
          toast.success(moveToTop ? `${memberName(member)} is now top-level` : `Moved under ${memberName(newSponsor)}`);
          setNewSponsor(null);
          setMoveToTop(false);
        },
        onError: onError("Couldn't move this member."),
      }
    );

  return (
    <div className="flex flex-col gap-4">
      {/* Upline breadcrumb: top-level → … → sponsor → member */}
      <nav aria-label="Upline" className="flex flex-wrap items-center gap-1 text-[12px]">
        {member.upline.length === 0 ? (
          <span className="font-semibold text-slate-400">Top-level member</span>
        ) : (
          member.upline.map((ancestor) => (
            <span key={ancestor.userId} className="inline-flex items-center gap-1">
              <button
                type="button"
                onClick={() => onSelect(ancestor.userId)}
                className="rounded-md px-1 font-semibold text-indigo-600 hover:bg-indigo-50 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                {memberName(ancestor)}
              </button>
              <ChevronRight size={12} className="text-slate-300" aria-hidden="true" />
            </span>
          ))
        )}
      </nav>

      <div className="flex items-start gap-3">
        <MemberAvatar member={member} size="h-12 w-12 text-[16px]" />
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-[18px] font-extrabold text-slate-800">{memberName(member)}</h2>
          <div className="mt-1 flex flex-wrap items-center gap-1.5">
            <RoleBadge role={member.role} />
            {member.tags.map((tag) => (
              <TagBadge key={tag._id} tag={tag} />
            ))}
            {member.isBlocked && (
              <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-bold text-rose-600">
                <UserX size={12} aria-hidden="true" /> Blocked
              </span>
            )}
          </div>
          <div className="mt-2 flex flex-col gap-0.5 text-[12.5px] text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <Mail size={13} aria-hidden="true" /> {member.email}
            </span>
            {member.phone && (
              <span className="inline-flex items-center gap-1.5">
                <Phone size={13} aria-hidden="true" /> {member.phone}
              </span>
            )}
            <span>
              Joined {formatDate(member.joinedAt)}
              {sponsor && ` · sponsored by ${memberName(sponsor)}`}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <Stat label="Direct" value={member.stats.direct} />
        <Stat label="Team" value={member.stats.total} />
        <Stat label="Levels" value={member.stats.levels} />
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl bg-pink-50/60 px-3 py-2.5 text-[12.5px] text-slate-600">
        <Gift size={14} className="text-pink-500" aria-hidden="true" />
        {member.referral?.canRefer ? (
          <span>
            Referral code <strong className="font-mono tracking-widest text-slate-800">{member.referral.code}</strong>
          </span>
        ) : (
          <span>Can't refer{member.referral?.reason === "no_referral_role" ? " (no referral role set)" : ""}</span>
        )}
        <span>· {member.referral?.referredCount || 0} referred</span>
        {member.referredBy && (
          <span>
            · joined through{" "}
            <button type="button" onClick={() => onSelect(member.referredBy.userId)} className="font-semibold text-indigo-600 hover:underline">
              {memberName(member.referredBy)}
            </button>
          </span>
        )}
      </div>

      {member.stats.byRole.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {member.stats.byRole.map((row) => (
            <span key={row.roleId} className="rounded-full bg-slate-100 px-2.5 py-1 text-[11.5px] font-semibold text-slate-600">
              {row.count} × {row.name}
            </span>
          ))}
        </div>
      )}

      <Section title="Role">
        <div className="flex flex-col gap-2 sm:flex-row">
          <select value={roleId} onChange={(e) => setRoleId(e.target.value)} aria-label="Role" className={ADMIN_INPUT}>
            {roles.map((role) => (
              <option key={role._id} value={role._id}>
                R{role.rank} · {role.name}
              </option>
            ))}
          </select>
          <button
            type="button"
            disabled={roleId === member.role._id || changeRole.isPending}
            onClick={() =>
              changeRole.mutate(
                { userId: member.userId, roleId },
                { onSuccess: () => toast.success("Role updated"), onError: onError("Couldn't change the role.") }
              )
            }
            className={`${ADMIN_PRIMARY_BUTTON} sm:w-auto`}
          >
            {changeRole.isPending && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
            Save
          </button>
        </div>
        <p className="mt-1.5 text-[12px] text-slate-400">Must rank below the sponsor and above everyone directly under this member.</p>
      </Section>

      <Section title="Tags">
        {tags.length === 0 ? (
          <p className="text-[12.5px] text-slate-400">No tags yet. Create them under Roles &amp; tags.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => {
              const active = tagIds.includes(tag._id);
              return (
                <button
                  key={tag._id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleTag(tag._id)}
                  className={`rounded-full border px-3 py-1 text-[12px] font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                    active ? `${TAG_STYLES[tag.color]} ring-2 ring-indigo-300` : "border-slate-200 bg-white text-slate-500 hover:border-slate-300"
                  }`}
                >
                  {tag.name}
                </button>
              );
            })}
          </div>
        )}
        {tagsChanged && (
          <button
            type="button"
            disabled={setTags.isPending}
            onClick={() =>
              setTags.mutate({ userId: member.userId, tagIds }, { onSuccess: () => toast.success("Tags updated"), onError: onError("Couldn't update tags.") })
            }
            className={`${ADMIN_PRIMARY_BUTTON} mt-3`}
          >
            {setTags.isPending && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
            Save tags
          </button>
        )}
      </Section>

      <Section title="Move (with the whole downline)">
        {!moveToTop && <MemberPicker value={newSponsor} onChange={setNewSponsor} excludeId={member.userId} placeholder="New sponsor…" allowTopLevel={false} />}
        {member.upline.length > 0 && (
          <label className="mt-2 inline-flex items-center gap-2 text-[13px] font-semibold text-slate-600">
            <input
              type="checkbox"
              checked={moveToTop}
              onChange={(e) => {
                setMoveToTop(e.target.checked);
                setNewSponsor(null);
              }}
              className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            Make top-level (no sponsor)
          </label>
        )}
        <button type="button" disabled={(!newSponsor && !moveToTop) || move.isPending} onClick={submitMove} className={`${ADMIN_SECONDARY_BUTTON} mt-3 w-full`}>
          {move.isPending ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <MoveRight size={16} aria-hidden="true" />}
          Move member
        </button>
      </Section>

      <Section title="Remove from network">
        <p className="mb-3 text-[12.5px] text-slate-500">
          {member.stats.direct > 0
            ? `Their ${member.stats.direct} direct member${member.stats.direct === 1 ? "" : "s"} move up to ${sponsor ? memberName(sponsor) : "the top level"}.`
            : "They have no members under them."}{" "}
          The login stays; block it under User Management if needed.
        </p>
        <button
          type="button"
          onClick={() => setConfirmRemove(true)}
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-white px-5 text-[14px] font-bold text-rose-600 hover:bg-rose-50 transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-rose-500/20"
        >
          <Trash2 size={16} aria-hidden="true" /> Remove from network
        </button>
      </Section>

      <ConfirmDialog
        open={confirmRemove}
        title={`Remove ${memberName(member)}?`}
        description={`They leave the network. ${member.stats.direct > 0 ? `Their direct members move up to ${sponsor ? memberName(sponsor) : "the top level"}.` : ""}`}
        confirmLabel="Remove"
        isPending={remove.isPending}
        onCancel={() => setConfirmRemove(false)}
        onConfirm={() =>
          remove.mutate(member.userId, {
            onSuccess: () => {
              toast.success(`${memberName(member)} removed from the network`);
              onRemoved();
            },
            onError: onError("Couldn't remove this member."),
            onSettled: () => setConfirmRemove(false),
          })
        }
      />
    </div>
  );
};

// Right-hand panel of the network page for the selected member
const MemberDetailPanel = ({ userId, onSelect, onRemoved }) => {
  const { data, isLoading, isError, refetch } = useGetNetworkMember(userId);

  return (
    <div className={`${ADMIN_CARD} p-5`}>
      {!userId ? (
        <p className="py-16 text-center text-[13.5px] text-slate-400">Select a member in the tree to see their details.</p>
      ) : isLoading ? (
        <div className="flex justify-center py-16">
          <Loader2 size={28} className="animate-spin text-indigo-600" aria-label="Loading member" />
        </div>
      ) : isError ? (
        <div className="py-12 text-center">
          <p className="font-bold text-rose-500">Couldn't load this member.</p>
          <button type="button" onClick={() => refetch()} className={`${ADMIN_SECONDARY_BUTTON} mt-3`}>
            Retry
          </button>
        </div>
      ) : (
        <MemberEditor key={`${data.data.userId}:${data.data.role._id}:${data.data.tags.map((t) => t._id).join()}`} member={data.data} onSelect={onSelect} onRemoved={onRemoved} />
      )}
    </div>
  );
};

export default MemberDetailPanel;
