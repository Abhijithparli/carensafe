import { useState } from "react";
import toast from "react-hot-toast";
import { Eye } from "lucide-react";
import ConfirmDialog from "../../common/ConfirmDialog";
import { useHasCustomerSession, useImpersonationHistory, useStartImpersonation } from "../../../hooks/Admin/ImpersonationHooks";
import { getErrorMessage } from "../../../utils/errorMessage";

const WHEN = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

// Full class strings per placement (users table row / member panel header)
const VARIANTS = {
  table:
    "inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 rounded-lg text-[12px] font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shadow-sm",
  panel:
    "inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-slate-100 px-3 text-[13px] font-semibold text-slate-700 hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-50 transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-slate-400/40",
};

const historyText = (history, isLoading, isError) => {
  if (isLoading) return "Checking recent views…";
  if (isError) return "Recent views couldn't be loaded.";
  if (!history?.length) return "No admin has viewed this account before.";
  return `Recent views: ${history.map((entry) => `${entry.adminName || entry.adminEmail} (${WHEN.format(new Date(entry.createdAt))})`).join(", ")}.`;
};

/**
 * "View as" for one account (Users table, Network member panel): confirms, then opens the site as that customer in a
 * view-only session (see useStartImpersonation). The dialog shows the account's latest views from the audit log.
 * user: { userId, firstName, lastName, email, isBlocked }. returnTo: the admin page Exit goes back to.
 */
const ViewAsCustomerButton = ({ user, returnTo, variant = "table" }) => {
  const [open, setOpen] = useState(false);
  const hasCustomerSession = useHasCustomerSession();
  const start = useStartImpersonation();
  const history = useImpersonationHistory(user.userId, open);
  const name = [user.firstName, user.lastName].filter(Boolean).join(" ") || user.email;

  const ask = () => {
    if (hasCustomerSession) {
      toast.error("Log out of the customer account in this browser first, then try again.");
      return;
    }
    setOpen(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={ask}
        disabled={user.isBlocked || start.isPending}
        title={user.isBlocked ? "Unblock this account to view it as the customer" : `View the site as ${name} (view only)`}
        className={VARIANTS[variant] || VARIANTS.table}
      >
        <Eye size={14} strokeWidth={2.5} aria-hidden="true" /> View as
      </button>

      <ConfirmDialog
        open={open}
        title={`View the site as ${name}?`}
        description={`You'll see the site exactly as ${name} does, in view-only mode: nothing can be changed. It ends after 30 minutes, on reload, or when you click Exit, and it's recorded. ${historyText(history.data?.data, history.isLoading, history.isError)}`}
        confirmLabel="View as customer"
        tone="primary"
        icon={Eye}
        isPending={start.isPending}
        onCancel={() => setOpen(false)}
        onConfirm={() =>
          start.mutate(
            { userId: user.userId, returnTo },
            {
              onError: (error) => toast.error(getErrorMessage(error, "Couldn't start the view-only session.")),
              onSettled: () => setOpen(false),
            }
          )
        }
      />
    </>
  );
};

export default ViewAsCustomerButton;
