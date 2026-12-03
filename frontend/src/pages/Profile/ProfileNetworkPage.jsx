import { Loader2, Network, UserRound, Users } from "lucide-react";
import { useGetMyNetwork } from "../../hooks/Network/NetworkHooks";
import { usePageTitle } from "../../hooks/common/usePageTitle";
import { getErrorMessage } from "../../utils/errorMessage";
import { formatDate } from "../../utils/date";
import DownlineTree from "../../components/Network/DownlineTree";
import ReferralCard from "../../components/Network/ReferralCard";
import EarningsCard from "../../components/Network/EarningsCard";

const CARD = "rounded-2xl border border-slate-100 bg-white shadow-[0_4px_18px_-12px_rgba(59,42,138,0.18)]";

const Stat = ({ label, value }) => (
  <div className={`${CARD} px-4 py-3`}>
    <p className="text-[12px] font-semibold text-slate-500">{label}</p>
    <p className="mt-0.5 text-[24px] font-extrabold text-[#1e1a3a]">{value}</p>
  </div>
);

// /profile/network: the logged-in member's role, sponsor and downline (read-only)
const ProfileNetworkPage = () => {
  usePageTitle("My Network");
  const { data, isLoading, isError, error, refetch } = useGetMyNetwork();
  const network = data?.data;

  if (isLoading) {
    return (
      <div role="status" className="flex min-h-[320px] items-center justify-center">
        <Loader2 size={28} aria-hidden="true" className="animate-spin text-[#d6008a]" />
        <span className="sr-only">Loading your network…</span>
      </div>
    );
  }

  if (isError) {
    const notMember = error?.response?.status === 404;
    return (
      <div className={`${CARD} flex flex-col items-center px-6 py-14 text-center`}>
        <Network size={36} className="text-pink-300" aria-hidden="true" />
        <p className="mt-3 text-[16px] font-extrabold text-[#1e1a3a]">{notMember ? "You're not in the network yet" : "Couldn't load your network"}</p>
        <p className="mt-1 text-[13px] text-slate-500">
          {notMember ? "Your sponsor or our team will add you." : getErrorMessage(error, "Please try again.")}
        </p>
        {!notMember && (
          <button type="button" onClick={() => refetch()} className="mt-4 rounded-full border border-pink-200 px-5 py-2 text-[13px] font-bold text-[#d6008a] hover:bg-[#fff5fa]">
            Try again
          </button>
        )}
      </div>
    );
  }

  const { me, sponsor, stats, downline, truncated, referral } = network;

  return (
    <div className="flex flex-col gap-4">
      <div className={`${CARD} p-5`}>
        <h1 className="text-[20px] font-extrabold text-[#1e1a3a]">My Network</h1>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-gradient-to-r from-[#3b2a8a] via-[#7c3aed] to-[#d6008a] px-3 py-1 text-[12px] font-bold text-white">{me.role.name}</span>
          {me.tags.map((tag) => (
            <span key={tag._id} className="rounded-full bg-slate-100 px-2.5 py-1 text-[11.5px] font-bold text-slate-600">
              {tag.name}
            </span>
          ))}
        </div>
        <p className="mt-3 flex items-center gap-1.5 text-[13px] text-slate-500">
          <UserRound size={14} aria-hidden="true" />
          {sponsor ? (
            <>
              Sponsor: <strong className="text-[#1e1a3a]">{[sponsor.firstName, sponsor.lastName].filter(Boolean).join(" ")}</strong> ({sponsor.role.name})
            </>
          ) : (
            "Top-level member"
          )}
          <span className="text-slate-300">·</span> Joined {formatDate(me.joinedAt)}
        </p>
      </div>

      {referral && <ReferralCard referral={referral} />}

      <EarningsCard />

      <div className="grid grid-cols-3 gap-3">
        <Stat label="Direct members" value={stats.direct} />
        <Stat label="Whole team" value={stats.total} />
        <Stat label="Levels" value={stats.levels} />
      </div>

      <div className={`${CARD} p-4 sm:p-5`}>
        <h2 className="mb-3 flex items-center gap-2 text-[16px] font-extrabold text-[#1e1a3a]">
          <Users size={18} className="text-[#d6008a]" aria-hidden="true" /> My team
        </h2>
        {downline.length === 0 ? (
          <p className="py-10 text-center text-[13.5px] text-slate-500">No one is in your team yet.</p>
        ) : (
          <DownlineTree members={downline} rootId={me.userId} />
        )}
        {truncated && <p className="mt-3 text-[12px] text-slate-400">Showing the first part of a very large team.</p>}
      </div>
    </div>
  );
};

export default ProfileNetworkPage;
