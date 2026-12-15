import { useState } from "react";
import toast from "react-hot-toast";
import { AlertCircle, Loader2 } from "lucide-react";
import Modal from "../../common/Modal";
import MemberPicker from "../Network/MemberPicker";
import { usePlaceCustomer } from "../../../hooks/Admin/NetworkHooks";
import { getErrorMessage } from "../../../utils/errorMessage";
import { ADMIN_LABEL, ADMIN_PRIMARY_BUTTON, ADMIN_SECONDARY_BUTTON } from "../Orders/adminOrderStyles";

const displayName = (user) => [user?.firstName, user?.lastName].filter(Boolean).join(" ") || user?.email || "this customer";

// Remounted for every opening (formKey), so the choice starts empty each time
const AssignSponsorForm = ({ user, onDone }) => {
  const mutation = usePlaceCustomer();
  const [sponsor, setSponsor] = useState(null);

  const assign = () =>
    mutation.mutate(
      { userId: user.userId, sponsorId: sponsor.userId },
      {
        onSuccess: () => {
          toast.success(`${displayName(user)} is now under ${displayName(sponsor)}`);
          onDone();
        },
      }
    );

  return (
    <div className="flex flex-col gap-5">
      <p className="text-[13px] text-slate-500">
        They get the referral role, like a referred customer, and stay a customer account. Level bonuses start from their next confirmed order; past orders
        don&apos;t earn any. The sponsor must rank above the referral role.
      </p>

      <div className="flex flex-col gap-1.5">
        <span className={ADMIN_LABEL}>Sponsor</span>
        <MemberPicker value={sponsor} onChange={setSponsor} excludeId={user.userId} allowTopLevel={false} />
      </div>

      {mutation.isError && (
        <div role="alert" className="flex items-start gap-2 rounded-xl bg-rose-50 px-4 py-3 text-[13px] font-semibold text-rose-600">
          <AlertCircle size={16} className="mt-0.5 flex-shrink-0" aria-hidden="true" />
          {getErrorMessage(mutation.error, "Couldn't assign the sponsor.")}
        </div>
      )}

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button type="button" onClick={onDone} className={ADMIN_SECONDARY_BUTTON}>
          Cancel
        </button>
        <button type="button" onClick={assign} disabled={!sponsor || mutation.isPending} className={ADMIN_PRIMARY_BUTTON}>
          {mutation.isPending && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
          Assign sponsor
        </button>
      </div>
    </div>
  );
};

/**
 * Places a customer who is outside the network under a member (User Management). Moving someone already placed is
 * done from the Network page (Manage › Change sponsor).
 */
// `user` stays set after closing (the content doesn't change while the dialog animates out); `formKey` starts a fresh form per opening
const AssignSponsorModal = ({ open, user, formKey, onClose }) => (
  <Modal open={open} title={`Assign a sponsor to ${displayName(user)}`} description={user?.email} onClose={onClose}>
    {user && <AssignSponsorForm key={formKey} user={user} onDone={onClose} />}
  </Modal>
);

export default AssignSponsorModal;
