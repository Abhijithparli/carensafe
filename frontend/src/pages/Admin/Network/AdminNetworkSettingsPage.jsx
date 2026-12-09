import { useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { ArrowLeft, Check, Gift, Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import ConfirmDialog from "../../../components/common/ConfirmDialog";
import {
  useCreateNetworkRole,
  useCreateNetworkTag,
  useDeleteNetworkRole,
  useDeleteNetworkTag,
  useGetNetworkRoles,
  useGetNetworkTags,
  useUpdateNetworkRole,
  useUpdateNetworkTag,
} from "../../../hooks/Admin/NetworkHooks";
import { usePageTitle } from "../../../hooks/common/usePageTitle";
import { getErrorMessage } from "../../../utils/errorMessage";
import { FRONTEND_ROUTES } from "../../../constants/frontendRoutes";
import { TagBadge } from "../../../components/Admin/Network/networkUi";
import { TAG_COLORS, TAG_SWATCHES, roleStyle } from "../../../components/Admin/Network/networkStyles";
import {
  ADMIN_CARD,
  ADMIN_INPUT,
  ADMIN_LABEL,
  ADMIN_PRIMARY_BUTTON,
  ADMIN_SECONDARY_BUTTON,
} from "../../../components/Admin/Orders/adminOrderStyles";

const ICON_BUTTON =
  "inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500";

const onError = (fallback) => (error) => toast.error(getErrorMessage(error, fallback));

// ── Roles ────────────────────────────────────────────────────────────────────────────────────────────────

const RoleForm = ({ initial, isPending, onSubmit, onCancel }) => {
  const [color, setColor] = useState(initial?.color || "");
  const [name, setName] = useState(initial?.name || "");
  const [rank, setRank] = useState(initial?.rank ?? "");
  const [description, setDescription] = useState(initial?.description || "");
  const rankNumber = Number(rank);
  const valid = name.trim().length >= 2 && Number.isInteger(rankNumber) && rankNumber >= 1 && rankNumber <= 100;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        // No colour chosen for a new role: the server picks one from the rank
        if (valid) onSubmit({ name: name.trim(), rank: rankNumber, description: description.trim(), ...(color && { color }) });
      }}
      className="grid grid-cols-1 gap-3 rounded-xl bg-slate-50 p-3 sm:grid-cols-[1fr_110px_1.4fr_auto] sm:items-end"
    >
      <label className="flex flex-col gap-1">
        <span className={ADMIN_LABEL}>Name</span>
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={50} placeholder="e.g. Distributor" className={ADMIN_INPUT} />
      </label>
      <label className="flex flex-col gap-1">
        <span className={ADMIN_LABEL}>Rank</span>
        <input value={rank} onChange={(e) => setRank(e.target.value)} type="number" min={1} max={100} placeholder="1 = top" className={ADMIN_INPUT} />
      </label>
      <label className="flex flex-col gap-1">
        <span className={ADMIN_LABEL}>Description</span>
        <input value={description} onChange={(e) => setDescription(e.target.value)} maxLength={300} placeholder="Optional" className={ADMIN_INPUT} />
      </label>
      <div className="flex gap-2 sm:row-start-1 sm:col-start-4">
        <button type="submit" disabled={!valid || isPending} className={ADMIN_PRIMARY_BUTTON}>
          {isPending ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <Check size={16} aria-hidden="true" />}
          {initial ? "Save" : "Add"}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className={ADMIN_SECONDARY_BUTTON} aria-label="Cancel">
            <X size={16} aria-hidden="true" />
          </button>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-3 sm:col-span-4">
        <span className={ADMIN_LABEL}>Colour</span>
        <ColorPicker value={color} onChange={setColor} />
        {!color && <span className="text-[12px] text-slate-400">Picked from the rank if you don't choose</span>}
      </div>
    </form>
  );
};

const RolesCard = () => {
  const { data, isLoading, isError } = useGetNetworkRoles();
  const create = useCreateNetworkRole();
  const update = useUpdateNetworkRole();
  const remove = useDeleteNetworkRole();
  const [editingId, setEditingId] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const roles = data?.data || [];

  return (
    <section className={`${ADMIN_CARD} p-5`}>
      <h2 className="text-[16px] font-extrabold text-slate-800">Roles</h2>
      <p className="mb-4 mt-1 text-[13px] text-slate-500">
        Rank 1 is the top of the network. A member can only be placed under someone with a higher rank (a lower number).
        The <strong>referral role</strong> is what customers get when they sign up through a member's link; members whose
        role ranks above it can refer.
      </p>

      <RoleForm key={create.isSuccess ? create.data?.data?._id : "new"} isPending={create.isPending} onSubmit={(values) => create.mutate(values, { onSuccess: () => toast.success("Role added"), onError: onError("Couldn't add this role.") })} />

      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-left text-sm text-slate-600">
          <thead className="border-b border-slate-100 bg-slate-50/80 text-[12px] font-bold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-4 py-3">Rank</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Members</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {isLoading && (
              <tr>
                <td colSpan={4} className="py-10 text-center">
                  <Loader2 size={24} className="mx-auto animate-spin text-indigo-600" aria-label="Loading roles" />
                </td>
              </tr>
            )}
            {isError && (
              <tr>
                <td colSpan={4} className="py-8 text-center font-bold text-rose-500">
                  Couldn't load roles.
                </td>
              </tr>
            )}
            {!isLoading && !isError && roles.length === 0 && (
              <tr>
                <td colSpan={4} className="py-8 text-center text-slate-400">
                  No roles yet. Add the top role first (rank 1).
                </td>
              </tr>
            )}
            {roles.map((role) =>
              editingId === role._id ? (
                <tr key={role._id}>
                  <td colSpan={4} className="px-2 py-2">
                    <RoleForm
                      initial={role}
                      isPending={update.isPending}
                      onCancel={() => setEditingId(null)}
                      onSubmit={(values) =>
                        update.mutate(
                          { id: role._id, ...values },
                          { onSuccess: () => { toast.success("Role updated"); setEditingId(null); }, onError: onError("Couldn't update this role.") }
                        )
                      }
                    />
                  </td>
                </tr>
              ) : (
                <tr key={role._id} className="hover:bg-slate-50/50">
                  <td className="px-4 py-3 font-extrabold text-indigo-600">R{role.rank}</td>
                  <td className="px-4 py-3">
                    <p className="flex flex-wrap items-center gap-2 font-bold text-slate-800">
                      <span aria-hidden="true" className={`h-3 w-3 rounded-full ${roleStyle(role).dot}`} />
                      {role.name}
                      {role.isReferralRole && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-pink-50 px-2 py-0.5 text-[11px] font-bold text-pink-700">
                          <Gift size={11} aria-hidden="true" /> Referral role
                        </span>
                      )}
                    </p>
                    {role.description && <p className="text-[12px] text-slate-400">{role.description}</p>}
                  </td>
                  <td className="px-4 py-3">{role.memberCount}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    <button
                      type="button"
                      disabled={update.isPending}
                      onClick={() =>
                        update.mutate(
                          { id: role._id, isReferralRole: !role.isReferralRole },
                          {
                            onSuccess: () => toast.success(role.isReferralRole ? "Referrals turned off" : `${role.name} is now the referral role`),
                            onError: onError("Couldn't change the referral role."),
                          }
                        )
                      }
                      aria-pressed={Boolean(role.isReferralRole)}
                      aria-label={role.isReferralRole ? `Stop using ${role.name} for referrals` : `Use ${role.name} for referred customers`}
                      title={role.isReferralRole ? "Stop using for referrals" : "Use for referred customers"}
                      className={`${ICON_BUTTON} ${role.isReferralRole ? "bg-pink-50 text-pink-600 hover:bg-pink-100" : "hover:bg-pink-50 hover:text-pink-600"}`}
                    >
                      <Gift size={15} aria-hidden="true" />
                    </button>
                    <button type="button" onClick={() => setEditingId(role._id)} aria-label={`Edit ${role.name}`} className={`${ICON_BUTTON} hover:bg-indigo-50 hover:text-indigo-600`}>
                      <Pencil size={15} aria-hidden="true" />
                    </button>
                    <button type="button" onClick={() => setToDelete(role)} aria-label={`Delete ${role.name}`} className={`${ICON_BUTTON} hover:bg-rose-50 hover:text-rose-600`}>
                      <Trash2 size={15} aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              )
            )}
          </tbody>
        </table>
      </div>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title={`Delete the ${toDelete?.name || ""} role?`}
        description="Only roles that no member has can be deleted."
        confirmLabel="Delete"
        isPending={remove.isPending}
        onCancel={() => setToDelete(null)}
        onConfirm={() =>
          remove.mutate(toDelete._id, {
            onSuccess: () => toast.success("Role deleted"),
            onError: onError("Couldn't delete this role."),
            onSettled: () => setToDelete(null),
          })
        }
      />
    </section>
  );
};

// ── Tags ─────────────────────────────────────────────────────────────────────────────────────────────────

const ColorPicker = ({ value, onChange }) => (
  <div role="radiogroup" aria-label="Tag colour" className="flex flex-wrap gap-1.5">
    {TAG_COLORS.map((color) => (
      <button
        key={color}
        type="button"
        role="radio"
        aria-checked={value === color}
        aria-label={color}
        onClick={() => onChange(color)}
        className={`h-7 w-7 rounded-full ${TAG_SWATCHES[color]} ring-offset-2 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
          value === color ? "ring-2 ring-slate-700" : ""
        }`}
      />
    ))}
  </div>
);

const TagForm = ({ initial, isPending, onSubmit, onCancel }) => {
  const [name, setName] = useState(initial?.name || "");
  const [color, setColor] = useState(initial?.color || "indigo");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (name.trim()) onSubmit({ name: name.trim(), color });
      }}
      className="flex flex-col gap-3 rounded-xl bg-slate-50 p-3"
    >
      <div className="flex gap-2">
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={40} placeholder="Tag name, e.g. Kerala" aria-label="Tag name" className={ADMIN_INPUT} />
        <button type="submit" disabled={!name.trim() || isPending} className={ADMIN_PRIMARY_BUTTON}>
          {isPending ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : initial ? <Check size={16} aria-hidden="true" /> : <Plus size={16} aria-hidden="true" />}
          {initial ? "Save" : "Add"}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className={ADMIN_SECONDARY_BUTTON} aria-label="Cancel">
            <X size={16} aria-hidden="true" />
          </button>
        )}
      </div>
      <ColorPicker value={color} onChange={setColor} />
    </form>
  );
};

const TagsCard = () => {
  const { data, isLoading, isError } = useGetNetworkTags();
  const create = useCreateNetworkTag();
  const update = useUpdateNetworkTag();
  const remove = useDeleteNetworkTag();
  const [editingId, setEditingId] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const tags = data?.data || [];

  return (
    <section className={`${ADMIN_CARD} p-5`}>
      <h2 className="text-[16px] font-extrabold text-slate-800">Tags</h2>
      <p className="mb-4 mt-1 text-[13px] text-slate-500">Free labels for grouping members (region, team, status…). A member can have several.</p>

      <TagForm key={create.isSuccess ? create.data?.data?._id : "new"} isPending={create.isPending} onSubmit={(values) => create.mutate(values, { onSuccess: () => toast.success("Tag added"), onError: onError("Couldn't add this tag.") })} />

      <ul className="mt-4 flex flex-col divide-y divide-slate-50">
        {isLoading && <li className="py-8 text-center"><Loader2 size={24} className="mx-auto animate-spin text-indigo-600" aria-label="Loading tags" /></li>}
        {isError && <li className="py-6 text-center font-bold text-rose-500">Couldn't load tags.</li>}
        {!isLoading && !isError && tags.length === 0 && <li className="py-6 text-center text-[13px] text-slate-400">No tags yet.</li>}
        {tags.map((tag) =>
          editingId === tag._id ? (
            <li key={tag._id} className="py-2">
              <TagForm
                initial={tag}
                isPending={update.isPending}
                onCancel={() => setEditingId(null)}
                onSubmit={(values) =>
                  update.mutate({ id: tag._id, ...values }, { onSuccess: () => { toast.success("Tag updated"); setEditingId(null); }, onError: onError("Couldn't update this tag.") })
                }
              />
            </li>
          ) : (
            <li key={tag._id} className="flex items-center gap-3 py-2.5">
              <TagBadge tag={tag} />
              <span className="flex-1 text-[12px] text-slate-400">
                {tag.memberCount} member{tag.memberCount === 1 ? "" : "s"}
              </span>
              <button type="button" onClick={() => setEditingId(tag._id)} aria-label={`Edit ${tag.name}`} className={`${ICON_BUTTON} hover:bg-indigo-50 hover:text-indigo-600`}>
                <Pencil size={15} aria-hidden="true" />
              </button>
              <button type="button" onClick={() => setToDelete(tag)} aria-label={`Delete ${tag.name}`} className={`${ICON_BUTTON} hover:bg-rose-50 hover:text-rose-600`}>
                <Trash2 size={15} aria-hidden="true" />
              </button>
            </li>
          )
        )}
      </ul>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title={`Delete the ${toDelete?.name || ""} tag?`}
        description={toDelete?.memberCount ? `It is removed from ${toDelete.memberCount} member${toDelete.memberCount === 1 ? "" : "s"}.` : "No member has it."}
        confirmLabel="Delete"
        isPending={remove.isPending}
        onCancel={() => setToDelete(null)}
        onConfirm={() =>
          remove.mutate(toDelete._id, {
            onSuccess: () => toast.success("Tag deleted"),
            onError: onError("Couldn't delete this tag."),
            onSettled: () => setToDelete(null),
          })
        }
      />
    </section>
  );
};

const AdminNetworkSettingsPage = () => {
  usePageTitle("Admin · Network roles & tags");
  return (
    <div className="p-6 max-w-7xl mx-auto">
      <Link to={FRONTEND_ROUTES.ADMIN_NETWORK} className="mb-3 inline-flex items-center gap-1.5 text-[13px] font-semibold text-indigo-600 no-underline hover:underline">
        <ArrowLeft size={15} aria-hidden="true" /> Network
      </Link>
      <h1 className="mb-6 text-2xl font-bold tracking-tight text-slate-800">Roles &amp; tags</h1>
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] xl:items-start">
        <RolesCard />
        <TagsCard />
      </div>
    </div>
  );
};

export default AdminNetworkSettingsPage;
