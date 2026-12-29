import { useState } from "react";
import toast from "react-hot-toast";
import { Check, ChevronRight, Copy, Gift, Link2, List, Loader2, Mail, MoveRight, Pencil, Phone, ShieldCheck, Trash2, UserPlus, UserX } from "lucide-react";
import ConfirmDialog from "../../common/ConfirmDialog";
import PayoutAccountSection from "./PayoutAccountSection";
import {
  useBlockMember,
  useChangeMemberRole,
  useGetNetworkChildren,
  useGetNetworkMember,
  useGetNetworkRoles,
  useGetNetworkTags,
  useMoveMember,
  useRemoveMember,
  useSetMemberTags,
  useUnblockMember,
} from "../../../hooks/Admin/NetworkHooks";
import { getErrorMessage } from "../../../utils/errorMessage";
import { formatDate } from "../../../utils/date";
import { referralLink } from "../../../utils/referral";
import { formatPaise } from "../../../utils/wallet";
import { ADMIN_INPUT } from "../Orders/adminOrderStyles";
import AdjustBonusModal from "./AdjustBonusModal";
import MemberPicker from "./MemberPicker";
import ViewAsCustomerButton from "../Users/ViewAsCustomerButton";
import EditUserModal from "../Users/EditUserModal";
import { FRONTEND_ROUTES } from "../../../constants/frontendRoutes";
import { TagBadge } from "./networkUi";
import { TAG_STYLES, initials, memberName, roleCode, roleStyle } from "./networkStyles";

// Neutral (reference) look for this panel
const DARK_BUTTON =
  "inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 text-[13px] font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50 transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/30";
const LIGHT_BUTTON =
  "inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-slate-100 px-4 text-[13px] font-semibold text-slate-700 hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-50 transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-slate-400/40";
const SECTION_TITLE = "text-[12px] font-semibold uppercase tracking-wide text-slate-400";

const TABS = [
  { key: "overview", label: "Overview" },
  { key: "team", label: "Team" },
  { key: "manage", label: "Manage" },
];

const onError = (fallback) => (error) => toast.error(getErrorMessage(error, fallback));

/**
 * Copies a member's referral link. Returns [copied, copy]: `copied` is true for 2 seconds after a copy. Without
 * clipboard access (e.g. a non-HTTPS host) it says so; the link is also shown selectable in the Overview tab.
 */
const useCopyReferralLink = (member) => {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    const link = referralLink(member.referral.code);
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      // One toast however often it's clicked
      toast.success(`${member.firstName}'s referral link copied`, { id: "referral-link-copied" });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Couldn't copy automatically. Select the link and copy it instead.");
    }
  };
  return [copied, copy];
};

const Stat = ({ label, value }) => (
  <div className="rounded-xl border border-slate-200 px-3 py-2.5">
    <p className="text-[11px] font-medium text-slate-500">{label}</p>
    <p className="mt-0.5 text-[18px] font-semibold text-slate-900">{value}</p>
  </div>
);

// ── Overview ─────────────────────────────────────────────────────────────────────────────────────────────

const OverviewTab = ({ member, onSelect }) => {
  const [adjusting, setAdjusting] = useState(false);
  const sponsor = member.upline[member.upline.length - 1];
  const [copied, copy] = useCopyReferralLink(member);
  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-3 gap-2">
        <Stat label="Direct" value={member.stats.direct} />
        <Stat label="Whole team" value={member.stats.total} />
        <Stat label="Levels below" value={member.stats.levels} />
      </div>

      <section>
        <h3 className={SECTION_TITLE}>Reporting line</h3>
        <nav aria-label="Upline" className="mt-2 flex flex-wrap items-center gap-1 text-[13px]">
          {member.upline.length === 0 ? (
            <span className="text-slate-500">Top-level member (no sponsor)</span>
          ) : (
            member.upline.map((ancestor) => (
              <span key={ancestor.userId} className="inline-flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onSelect(ancestor.userId)}
                  className="rounded-md px-1 font-medium text-slate-700 underline decoration-slate-300 underline-offset-2 hover:text-slate-900 hover:decoration-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
                >
                  {memberName(ancestor)}
                </button>
                <ChevronRight size={13} className="text-slate-300" aria-hidden="true" />
              </span>
            ))
          )}
          {member.upline.length > 0 && <span className="font-semibold text-slate-900">{memberName(member)}</span>}
        </nav>
      </section>

      <section>
        <h3 className={SECTION_TITLE}>Contact</h3>
        <dl className="mt-2 grid grid-cols-[110px_minmax(0,1fr)] gap-y-1.5 text-[13px]">
          <dt className="text-slate-500">Email</dt>
          <dd className="truncate text-slate-800">{member.email}</dd>
          <dt className="text-slate-500">Phone</dt>
          <dd className="text-slate-800">{member.phone || "—"}</dd>
          <dt className="text-slate-500">Joined</dt>
          <dd className="text-slate-800">{formatDate(member.joinedAt)}</dd>
          <dt className="text-slate-500">Sponsor</dt>
          <dd className="text-slate-800">{sponsor ? memberName(sponsor) : "—"}</dd>
          <dt className="text-slate-500">Account</dt>
          <dd className="text-slate-800">{member.accountType === "network" ? "Network (pays online only)" : "Customer"}</dd>
        </dl>
      </section>

      {member.tags.length > 0 && (
        <section>
          <h3 className={SECTION_TITLE}>Tags</h3>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {member.tags.map((tag) => (
              <TagBadge key={tag._id} tag={tag} />
            ))}
          </div>
        </section>
      )}

      {member.stats.byRole.length > 0 && (
        <section>
          <h3 className={SECTION_TITLE}>Team by role</h3>
          <ul className="mt-2 divide-y divide-slate-100 rounded-xl border border-slate-200">
            {member.stats.byRole.map((row) => (
              <li key={row.roleId} className="flex items-center justify-between px-3 py-2 text-[13px]">
                <span className="inline-flex items-center gap-2 text-slate-700">
                  <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-full ${roleStyle(row).dot}`} />
                  {row.name}
                </span>
                <span className="rounded-md border border-slate-200 px-1.5 text-[12px] font-semibold text-slate-600">{row.count}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section>
        <h3 className={SECTION_TITLE}>Level bonus</h3>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <Stat label="Unpaid" value={formatPaise(member.bonus?.unpaidPaise || 0)} />
          <Stat label="Paid out" value={formatPaise(member.bonus?.paidPaise || 0)} />
        </div>
        <button type="button" onClick={() => setAdjusting(true)} className={`${LIGHT_BUTTON} mt-2`}>
          Adjust bonus
        </button>
        <AdjustBonusModal member={adjusting ? member : null} onClose={() => setAdjusting(false)} />
      </section>

      <section>
        <h3 className={SECTION_TITLE}>Referrals</h3>
        {member.referral?.canRefer && (
          <div className="mt-2 flex flex-col gap-2 sm:flex-row">
            <label className="min-w-0 flex-1">
              <span className="sr-only">Referral link</span>
              <input
                readOnly
                value={referralLink(member.referral.code)}
                onFocus={(e) => e.target.select()}
                className="h-10 w-full truncate rounded-xl border border-slate-200 bg-slate-50 px-3 font-mono text-[12.5px] text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-400"
              />
            </label>
            <button type="button" onClick={copy} className={DARK_BUTTON}>
              {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
              {copied ? "Copied" : "Copy link"}
            </button>
          </div>
        )}
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-slate-200 px-3 py-2.5 text-[13px] text-slate-600">
          <Gift size={15} className="text-slate-400" aria-hidden="true" />
          {member.referral?.canRefer ? (
            <span>
              Code <strong className="font-mono tracking-widest text-slate-900">{member.referral.code}</strong>
            </span>
          ) : (
            <span>Can't refer{member.referral?.reason === "no_referral_role" ? " (no referral role set)" : ""}</span>
          )}
          <span>· {member.referral?.referredCount || 0} referred</span>
          {member.referredBy && (
            <span>
              · joined through{" "}
              <button type="button" onClick={() => onSelect(member.referredBy.userId)} className="font-semibold text-slate-900 underline underline-offset-2">
                {memberName(member.referredBy)}
              </button>
            </span>
          )}
        </div>
      </section>
    </div>
  );
};

// ── Team ─────────────────────────────────────────────────────────────────────────────────────────────────

const TeamTab = ({ member, onSelect, onAddUnder, onShowDownline }) => {
  const { data, isLoading, isError } = useGetNetworkChildren(member.userId, member.stats.direct > 0);
  const children = data?.data || [];

  return (
    <div>
      <div className="flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-[17px] font-semibold text-slate-900">
          Direct members
          <span className="rounded-full border border-slate-200 px-2 text-[13px] font-medium text-slate-600">{member.stats.direct}</span>
        </h3>
        {onAddUnder && (
          <button type="button" onClick={() => onAddUnder(member)} className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-slate-900 underline underline-offset-4 hover:text-slate-700">
            <UserPlus size={15} aria-hidden="true" /> Add member
          </button>
        )}
      </div>

      {onShowDownline && member.stats.direct > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-[12.5px] text-slate-600">
          <List size={15} aria-hidden="true" className="text-slate-500" />
          <span className="mr-auto">Open in the list view to filter, sort and export</span>
          <button type="button" onClick={() => onShowDownline(member, "1")} className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-semibold text-slate-800 hover:bg-slate-100">
            Direct members
          </button>
          <button type="button" onClick={() => onShowDownline(member, "")} className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-semibold text-slate-800 hover:bg-slate-100">
            Whole downline ({member.stats.total})
          </button>
        </div>
      )}

      {member.stats.direct === 0 ? (
        <p className="mt-6 rounded-xl border border-dashed border-slate-200 py-10 text-center text-[13px] text-slate-500">No one is under {member.firstName} yet.</p>
      ) : isLoading ? (
        <div className="flex justify-center py-10">
          <Loader2 size={22} className="animate-spin text-slate-400" aria-label="Loading team" />
        </div>
      ) : isError ? (
        <p className="mt-6 text-center text-[13px] font-semibold text-rose-500">Couldn't load the team.</p>
      ) : (
        <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-left text-[13px]">
            <thead className="bg-slate-50 text-[12px] font-semibold text-slate-600">
              <tr>
                <th className="px-3 py-2.5">Name</th>
                <th className="px-3 py-2.5">Role</th>
                <th className="px-3 py-2.5 text-right">Team</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {children.map((child) => (
                <tr key={child.userId} className="hover:bg-slate-50">
                  <td className="px-3 py-2.5">
                    <button type="button" onClick={() => onSelect(child.userId)} className="flex items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400">
                      <span aria-hidden="true" className={`flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${roleStyle(child.role).avatar}`}>
                        {initials(child)}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate font-medium text-slate-900">{memberName(child)}</span>
                        <span className="block truncate text-[11.5px] text-slate-500">{child.email}</span>
                      </span>
                    </button>
                  </td>
                  <td className="px-3 py-2.5">
                    <span className={`rounded-md border px-2 py-0.5 text-[12px] font-medium ${roleStyle(child.role).chip}`}>{child.role?.name}</span>
                  </td>
                  <td className="px-3 py-2.5 text-right text-slate-600">{child.downlineCount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

// ── Manage ───────────────────────────────────────────────────────────────────────────────────────────────

const ManageTab = ({ member, onRemoved }) => {
  const { data: rolesData } = useGetNetworkRoles();
  const { data: tagsData } = useGetNetworkTags();
  const roles = rolesData?.data || [];
  const tags = tagsData?.data || [];

  const changeRole = useChangeMemberRole();
  const setTags = useSetMemberTags();
  const move = useMoveMember();
  const remove = useRemoveMember();
  const block = useBlockMember();
  const unblock = useUnblockMember();
  const access = member.isBlocked ? unblock : block;

  const [roleId, setRoleId] = useState(member.role._id);
  const [tagIds, setTagIds] = useState(member.tags.map((tag) => tag._id));
  const [newSponsor, setNewSponsor] = useState(null);
  const [moveToTop, setMoveToTop] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [confirmAccess, setConfirmAccess] = useState(false);
  const [editing, setEditing] = useState(false);

  const sponsor = member.upline[member.upline.length - 1];
  const tagsChanged = [...tagIds].sort().join() !== member.tags.map((tag) => tag._id).sort().join();
  const toggleTag = (tagId) => setTagIds((current) => (current.includes(tagId) ? current.filter((id) => id !== tagId) : [...current, tagId]));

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
    <div className="flex flex-col gap-6">
      <section>
        <h3 className={SECTION_TITLE}>Account</h3>
        <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[13px] text-slate-500">Name, email, phone, or a new password for {member.firstName}'s login.</p>
          <button type="button" onClick={() => setEditing(true)} className={`${LIGHT_BUTTON} flex-shrink-0`}>
            <Pencil size={15} aria-hidden="true" /> Edit details
          </button>
        </div>
        <EditUserModal
          open={editing}
          user={{ userId: member.userId, firstName: member.firstName, lastName: member.lastName, email: member.email, phone: member.phone }}
          onClose={() => setEditing(false)}
        />
      </section>

      <section>
        <h3 className={SECTION_TITLE}>Bank details for payouts</h3>
        <div className="mt-2">
          <PayoutAccountSection key={member.userId} userId={member.userId} memberFirstName={member.firstName} editable />
        </div>
      </section>

      <section>
        <h3 className={SECTION_TITLE}>Role</h3>
        <div className="mt-2 flex flex-col gap-2 sm:flex-row">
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
            onClick={() => changeRole.mutate({ userId: member.userId, roleId }, { onSuccess: () => toast.success("Role updated"), onError: onError("Couldn't change the role.") })}
            className={`${DARK_BUTTON} h-11`}
          >
            {changeRole.isPending && <Loader2 size={15} className="animate-spin" aria-hidden="true" />}
            Save
          </button>
        </div>
        <p className="mt-1.5 text-[12px] text-slate-500">Must rank below the sponsor and above everyone directly under this member.</p>
      </section>

      <section>
        <h3 className={SECTION_TITLE}>Tags</h3>
        {tags.length === 0 ? (
          <p className="mt-2 text-[13px] text-slate-500">No tags yet. Create them under Roles &amp; tags.</p>
        ) : (
          <div className="mt-2 flex flex-wrap gap-2">
            {tags.map((tag) => {
              const active = tagIds.includes(tag._id);
              return (
                <button
                  key={tag._id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleTag(tag._id)}
                  className={`rounded-lg border px-2.5 py-1 text-[12px] font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 ${
                    active ? `${TAG_STYLES[tag.color]} ring-2 ring-slate-900/70` : "border-slate-200 bg-white text-slate-500 hover:border-slate-300"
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
            onClick={() => setTags.mutate({ userId: member.userId, tagIds }, { onSuccess: () => toast.success("Tags updated"), onError: onError("Couldn't update tags.") })}
            className={`${DARK_BUTTON} mt-3`}
          >
            {setTags.isPending && <Loader2 size={15} className="animate-spin" aria-hidden="true" />}
            Save tags
          </button>
        )}
      </section>

      <section>
        <h3 className={SECTION_TITLE}>Change sponsor</h3>
        <p className="mt-1.5 text-[12.5px] text-slate-600">
          Current sponsor: <span className="font-semibold text-slate-800">{sponsor ? memberName(sponsor) : "none (top level)"}</span>. Their whole team
          moves with them.
        </p>
        <div className="mt-2">
          {!moveToTop && <MemberPicker value={newSponsor} onChange={setNewSponsor} excludeId={member.userId} placeholder="New sponsor…" allowTopLevel={false} />}
          {member.upline.length > 0 && (
            <label className="mt-2 inline-flex items-center gap-2 text-[13px] text-slate-600">
              <input
                type="checkbox"
                checked={moveToTop}
                onChange={(e) => {
                  setMoveToTop(e.target.checked);
                  setNewSponsor(null);
                }}
                className="h-4 w-4 rounded border-slate-300 accent-slate-900"
              />
              Make top-level (no sponsor)
            </label>
          )}
          <button type="button" disabled={(!newSponsor && !moveToTop) || move.isPending} onClick={submitMove} className={`${LIGHT_BUTTON} mt-3 w-full`}>
            {move.isPending ? <Loader2 size={15} className="animate-spin" aria-hidden="true" /> : <MoveRight size={15} aria-hidden="true" />}
            Change sponsor
          </button>
        </div>
      </section>

      <section className={`rounded-xl border p-4 ${member.isBlocked ? "border-emerald-100 bg-emerald-50/40" : "border-amber-100 bg-amber-50/40"}`}>
        <h3 className={`text-[13px] font-semibold ${member.isBlocked ? "text-emerald-800" : "text-amber-800"}`}>Login access</h3>
        <p className="mt-1 text-[12.5px] text-slate-600">
          {member.isBlocked
            ? `${member.firstName} is blocked: they can't log in, and the level bonus they would earn goes to the next member above them.`
            : `Blocking stops ${member.firstName} from logging in. While blocked, the level bonus they would earn goes to the next member above them (who gets their own amount plus ${member.firstName}'s). They stay in the tree with their team.`}
        </p>
        <button
          type="button"
          onClick={() => setConfirmAccess(true)}
          className={`mt-3 inline-flex h-10 items-center gap-2 rounded-xl border bg-white px-4 text-[13px] font-semibold focus-visible:outline-none focus-visible:ring-4 ${
            member.isBlocked ? "border-emerald-200 text-emerald-700 hover:bg-emerald-50 focus-visible:ring-emerald-500/20" : "border-amber-200 text-amber-700 hover:bg-amber-50 focus-visible:ring-amber-500/20"
          }`}
        >
          {member.isBlocked ? <ShieldCheck size={15} aria-hidden="true" /> : <UserX size={15} aria-hidden="true" />}
          {member.isBlocked ? "Unblock" : "Block"}
        </button>
      </section>

      <section className="rounded-xl border border-rose-100 bg-rose-50/40 p-4">
        <h3 className="text-[13px] font-semibold text-rose-700">Remove from network</h3>
        <p className="mt-1 text-[12.5px] text-slate-600">
          {member.stats.direct > 0
            ? `Their ${member.stats.direct} direct member${member.stats.direct === 1 ? "" : "s"} move up to ${sponsor ? memberName(sponsor) : "the top level"}.`
            : "They have no members under them."}{" "}
          The login stays; use Block above to stop it.
        </p>
        <button
          type="button"
          onClick={() => setConfirmRemove(true)}
          className="mt-3 inline-flex h-10 items-center gap-2 rounded-xl border border-rose-200 bg-white px-4 text-[13px] font-semibold text-rose-600 hover:bg-rose-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-rose-500/20"
        >
          <Trash2 size={15} aria-hidden="true" /> Remove from network
        </button>
      </section>

      <ConfirmDialog
        open={confirmAccess}
        title={member.isBlocked ? `Unblock ${memberName(member)}?` : `Block ${memberName(member)}?`}
        description={
          member.isBlocked
            ? "They can log in again and earn level bonuses from new orders."
            : "They can't log in until unblocked. New level bonuses they would earn go to the next member above them. Bonuses already credited stay theirs."
        }
        confirmLabel={member.isBlocked ? "Unblock" : "Block"}
        tone={member.isBlocked ? "primary" : "danger"}
        isPending={access.isPending}
        onCancel={() => setConfirmAccess(false)}
        onConfirm={() =>
          access.mutate(member.userId, {
            onSuccess: () => toast.success(member.isBlocked ? `${memberName(member)} unblocked` : `${memberName(member)} blocked`),
            onError: onError(member.isBlocked ? "Couldn't unblock this member." : "Couldn't block this member."),
            onSettled: () => setConfirmAccess(false),
          })
        }
      />

      <ConfirmDialog
        open={confirmRemove}
        title={`Remove ${memberName(member)}?`}
        description={`They leave the network.${member.stats.direct > 0 ? ` Their direct members move up to ${sponsor ? memberName(sponsor) : "the top level"}.` : ""}`}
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

// ── Panel ────────────────────────────────────────────────────────────────────────────────────────────────

const MemberDetails = ({ member, onSelect, onRemoved, onAddUnder, onShowDownline }) => {
  const [tab, setTab] = useState("overview");
  const [linkCopied, copyLink] = useCopyReferralLink(member);
  return (
    <div className="flex flex-col gap-5">
      {/* Identity */}
      <div className="flex items-start gap-4">
        {member.avatarUrl ? (
          <img src={member.avatarUrl} alt="" className="h-14 w-14 flex-shrink-0 rounded-2xl object-cover" />
        ) : (
          <span aria-hidden="true" className={`flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-2xl text-[18px] font-bold ${roleStyle(member.role).avatar}`}>
            {initials(member)}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className={`rounded-md border px-1.5 py-0.5 text-[11px] font-semibold tracking-wide ${roleStyle(member.role).chip}`}>{roleCode(member.role.name)}</span>
            {member.isBlocked && (
              <span className="inline-flex items-center gap-1 rounded-md bg-rose-50 px-1.5 py-0.5 text-[11px] font-semibold text-rose-600">
                <UserX size={11} aria-hidden="true" /> Blocked
              </span>
            )}
          </div>
          <h2 className="mt-1 truncate text-[20px] font-semibold text-slate-900">{memberName(member)}</h2>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[13px] text-slate-500">
            <span className={`font-semibold ${roleStyle(member.role).text}`}>{member.role.name}</span>
            <span className="inline-flex items-center gap-1">
              <Mail size={12} aria-hidden="true" /> {member.email}
            </span>
            {member.phone && (
              <span className="inline-flex items-center gap-1">
                <Phone size={12} aria-hidden="true" /> {member.phone}
              </span>
            )}
          </p>
        </div>
        <div className="flex flex-shrink-0 flex-col gap-2 sm:flex-row">
          <ViewAsCustomerButton
            variant="panel"
            user={{ userId: member.userId, firstName: member.firstName, lastName: member.lastName, email: member.email, isBlocked: member.isBlocked }}
            returnTo={FRONTEND_ROUTES.ADMIN_NETWORK}
          />
          {member.referral?.canRefer && (
            <button
              type="button"
              onClick={copyLink}
              className={`${LIGHT_BUTTON} px-3`}
              aria-label={`Copy ${member.firstName}'s referral link`}
              title={`Copy ${member.firstName}'s referral link`}
            >
              {linkCopied ? <Check size={15} aria-hidden="true" /> : <Link2 size={15} aria-hidden="true" />}
              <span className="hidden sm:inline">{linkCopied ? "Copied" : "Copy link"}</span>
            </button>
          )}
          {onAddUnder && (
            <button type="button" onClick={() => onAddUnder(member)} className={`${LIGHT_BUTTON} hidden px-3 sm:inline-flex`} title={`Add a member under ${member.firstName}`}>
              <UserPlus size={15} aria-hidden="true" /> Add
            </button>
          )}
        </div>
      </div>

      <hr className="border-t-2 border-dotted border-slate-200" />

      {/* Segmented tabs */}
      <div role="tablist" aria-label="Member sections" className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1">
        {TABS.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={tab === key}
            onClick={() => setTab(key)}
            className={`h-9 rounded-lg text-[13px] font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 ${
              tab === key ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"
            }`}
          >
            {label}
            {key === "team" && member.stats.direct > 0 ? ` (${member.stats.direct})` : ""}
          </button>
        ))}
      </div>

      <div role="tabpanel">
        {tab === "overview" && <OverviewTab member={member} onSelect={onSelect} />}
        {tab === "team" && <TeamTab member={member} onSelect={onSelect} onAddUnder={onAddUnder} onShowDownline={onShowDownline} />}
        {tab === "manage" && <ManageTab key={`${member.role._id}:${member.tags.map((t) => t._id).join()}`} member={member} onRemoved={onRemoved} />}
      </div>
    </div>
  );
};

// Details and actions of one member (shown in the network page's drawer when a tree node is clicked)
const MemberDetailPanel = ({ userId, onSelect, onRemoved, onAddUnder, onShowDownline }) => {
  const { data, isLoading, isError, refetch } = useGetNetworkMember(userId);

  if (isLoading) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 size={28} className="animate-spin text-slate-400" aria-label="Loading member" />
      </div>
    );
  }
  if (isError) {
    return (
      <div className="py-12 text-center">
        <p className="font-semibold text-rose-500">Couldn't load this member.</p>
        <button type="button" onClick={() => refetch()} className={`${LIGHT_BUTTON} mt-3`}>
          Retry
        </button>
      </div>
    );
  }
  // Keyed by member: switching members resets the tab and the edit state
  return <MemberDetails key={data.data.userId} member={data.data} onSelect={onSelect} onRemoved={onRemoved} onAddUnder={onAddUnder} onShowDownline={onShowDownline} />;
};

export default MemberDetailPanel;
