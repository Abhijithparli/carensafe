// Tab title: "My Orders" (before + accent), plus an optional action on the right
const ProfileHeading = ({ before = "My", accent, description, action }) => (
  <div className="mb-5 flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
    <div className="min-w-0">
      <h1 className="font-display text-3xl text-ink">
        {before} {accent}
      </h1>
      {description && <p className="mt-1 text-[0.9375rem] text-ink-soft">{description}</p>}
    </div>
    {action}
  </div>
);

export default ProfileHeading;
