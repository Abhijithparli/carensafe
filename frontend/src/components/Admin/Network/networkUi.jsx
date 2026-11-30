// Shared badges / avatar of the admin network screens
import { TAG_STYLES, roleStyle } from "./networkStyles";

export const TagBadge = ({ tag }) => (
  <span
    className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-bold ${TAG_STYLES[tag.color] || TAG_STYLES.slate}`}
  >
    {tag.name}
  </span>
);

// "R1 · Area Manager": rank first, so the hierarchy reads at a glance
export const RoleBadge = ({ role }) =>
  role ? (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-bold ${roleStyle(role).chip}`}>
      <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${roleStyle(role).dot}`} />
      {role.name}
    </span>
  ) : null;

export const MemberAvatar = ({ member, size = "h-8 w-8 text-[12px]" }) =>
  member?.avatarUrl ? (
    <img src={member.avatarUrl} alt="" className={`${size} flex-shrink-0 rounded-full border border-slate-200 object-cover`} />
  ) : (
    <span
      aria-hidden="true"
      className={`${size} flex flex-shrink-0 items-center justify-center rounded-full border border-indigo-100 bg-indigo-50 font-bold text-indigo-600`}
    >
      {(member?.firstName?.[0] || "?").toUpperCase()}
    </span>
  );
