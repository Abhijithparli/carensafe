import { useId, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { AlertCircle, Loader2 } from "lucide-react";
import Modal from "../../common/Modal";
import { useCreateNetworkMember, useGetNetworkRoles, useGetNetworkTags } from "../../../hooks/Admin/NetworkHooks";
import { getErrorMessage } from "../../../utils/errorMessage";
import { ADMIN_INPUT, ADMIN_LABEL, ADMIN_PRIMARY_BUTTON, ADMIN_SECONDARY_BUTTON } from "../Orders/adminOrderStyles";
import MemberPicker from "./MemberPicker";
import { TAG_STYLES, memberName } from "./networkStyles";

// Same rules as the backend createMemberSchema (network.validation.js)
const memberSchema = z.object({
  firstName: z.string().trim().min(1, "First name is required").max(60),
  lastName: z.string().trim().max(60),
  email: z.string().trim().email("Enter a valid email address").max(254),
  phone: z
    .string()
    .trim()
    .refine((value) => value === "" || /^[6-9]\d{9}$/.test(value), "Enter a valid 10-digit Indian mobile number"),
  password: z
    .string()
    .min(8, "At least 8 characters")
    .max(128)
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*])/, "Needs upper and lower case letters, a number and one of !@#$%^&*"),
  roleId: z.string().min(1, "Choose a role"),
});

const Field = ({ id, label, error, children }) => (
  <div className="flex flex-col gap-1.5">
    <label htmlFor={id} className={ADMIN_LABEL}>
      {label}
    </label>
    {children}
    {error && (
      <p id={`${id}-error`} className="text-[12px] font-semibold text-rose-500">
        {error}
      </p>
    )}
  </div>
);

const MemberForm = ({ defaultSponsor, onDone }) => {
  const formId = useId();
  const create = useCreateNetworkMember();
  const { data: rolesData } = useGetNetworkRoles();
  const { data: tagsData } = useGetNetworkTags();
  const roles = rolesData?.data || [];
  const tags = tagsData?.data || [];
  const [sponsor, setSponsor] = useState(defaultSponsor || null);
  const [tagIds, setTagIds] = useState([]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(memberSchema),
    mode: "onTouched",
    defaultValues: { firstName: "", lastName: "", email: "", phone: "", password: "", roleId: "" },
  });

  // Only roles ranked below the sponsor can be placed under them
  const allowedRoles = sponsor ? roles.filter((role) => role.rank > sponsor.role.rank) : roles;

  const toggleTag = (tagId) =>
    setTagIds((current) => (current.includes(tagId) ? current.filter((id) => id !== tagId) : [...current, tagId]));

  const onSubmit = (values) =>
    create.mutate(
      { ...values, parentId: sponsor?.userId || null, tagIds },
      {
        onSuccess: (response) => {
          toast.success(`${memberName(response.data)} added to the network`);
          onDone(response.data.userId);
        },
      }
    );

  if (roles.length === 0) {
    return (
      <p className="rounded-xl bg-amber-50 px-4 py-3 text-[13px] font-semibold text-amber-800">
        Create at least one role (Network › Roles &amp; tags) before adding members.
      </p>
    );
  }

  const inputProps = (name) => ({
    id: `${formId}-${name}`,
    "aria-invalid": Boolean(errors[name]),
    "aria-describedby": errors[name] ? `${formId}-${name}-error` : undefined,
    ...register(name),
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
      {create.isError && (
        <div role="alert" className="flex items-start gap-2 rounded-xl bg-rose-50 px-4 py-3 text-[13px] font-semibold text-rose-600">
          <AlertCircle size={16} className="mt-0.5 flex-shrink-0" aria-hidden="true" />
          {getErrorMessage(create.error, "Couldn't add this member. Please try again.")}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field id={`${formId}-firstName`} label="First name" error={errors.firstName?.message}>
          <input {...inputProps("firstName")} autoComplete="off" className={ADMIN_INPUT} />
        </Field>
        <Field id={`${formId}-lastName`} label="Last name" error={errors.lastName?.message}>
          <input {...inputProps("lastName")} autoComplete="off" className={ADMIN_INPUT} />
        </Field>
        <Field id={`${formId}-email`} label="Email (login)" error={errors.email?.message}>
          <input {...inputProps("email")} type="email" autoComplete="off" className={ADMIN_INPUT} />
        </Field>
        <Field id={`${formId}-phone`} label="Phone" error={errors.phone?.message}>
          <input {...inputProps("phone")} inputMode="numeric" autoComplete="off" className={ADMIN_INPUT} />
        </Field>
        <Field id={`${formId}-password`} label="Temporary password" error={errors.password?.message}>
          <input {...inputProps("password")} type="password" autoComplete="new-password" className={ADMIN_INPUT} />
        </Field>
        <Field id={`${formId}-roleId`} label="Role" error={errors.roleId?.message}>
          <select {...inputProps("roleId")} className={ADMIN_INPUT}>
            <option value="">Choose a role</option>
            {allowedRoles.map((role) => (
              <option key={role._id} value={role._id}>
                R{role.rank} · {role.name}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <div className="flex flex-col gap-1.5">
        <span className={ADMIN_LABEL}>Sponsor (placed under)</span>
        <MemberPicker value={sponsor} onChange={setSponsor} />
        {sponsor && allowedRoles.length === 0 && (
          <p className="text-[12px] font-semibold text-amber-700">No role ranks below {memberName(sponsor)}'s role.</p>
        )}
      </div>

      {tags.length > 0 && (
        <fieldset className="flex flex-col gap-2">
          <legend className={`${ADMIN_LABEL} mb-1.5`}>Tags</legend>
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
        </fieldset>
      )}

      <p className="text-[12px] text-slate-400">
        The member can log in with this email and password to see their network. Network accounts can shop, paying online (their wallet holds their level bonus).
      </p>

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button type="button" onClick={() => onDone(null)} className={ADMIN_SECONDARY_BUTTON}>
          Cancel
        </button>
        <button type="submit" disabled={create.isPending} className={ADMIN_PRIMARY_BUTTON}>
          {create.isPending && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
          Add member
        </button>
      </div>
    </form>
  );
};

// Creates a network account and places it in the tree. `defaultSponsor`: the member selected in the tree, if any.
// onClose(newUserId | null)
const AddMemberModal = ({ open, defaultSponsor, onClose }) => (
  <Modal open={open} title="Add network member" description="Creates a login and places it in the network." size="lg" onClose={() => onClose(null)}>
    <MemberForm defaultSponsor={defaultSponsor} onDone={onClose} />
  </Modal>
);

export default AddMemberModal;
