import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ChevronRight } from "lucide-react";
import SectionError from "../../components/Home/SectionError";
import MemberDashboardView, { DashboardSkeleton, NotInNetwork } from "../../components/Network/MemberDashboardView";
import { useGetMemberDashboard } from "../../hooks/Network/NetworkHooks";
import { usePageTitle } from "../../hooks/common/usePageTitle";
import { FRONTEND_ROUTES, memberDashboardPath } from "../../constants/frontendRoutes";
import { FOCUS_RING } from "../../constants/customerTheme";

const fullName = (person) => [person?.firstName, person?.lastName].filter(Boolean).join(" ");
const CRUMB = `rounded-md px-1 font-semibold text-slate-500 hover:text-[#d6008a] ${FOCUS_RING}`;

// You › (members in between) › this member
const Breadcrumb = ({ path, member }) => (
  <nav aria-label="Where this member is in your team">
    <ol className="flex flex-wrap items-center gap-1 text-[13px]">
      <li>
        <Link to={FRONTEND_ROUTES.PROFILE} className={CRUMB}>
          You
        </Link>
      </li>
      {path.map((person) => (
        <li key={person.userId} className="flex items-center gap-1">
          <ChevronRight size={14} aria-hidden="true" className="text-slate-300" />
          <Link to={memberDashboardPath(person.userId)} className={CRUMB}>
            {fullName(person)}
          </Link>
        </li>
      ))}
      <li className="flex items-center gap-1">
        <ChevronRight size={14} aria-hidden="true" className="text-slate-300" />
        <span aria-current="page" className="px-1 font-bold text-[#1e1a3a]">
          {fullName(member)}
        </span>
      </li>
    </ol>
  </nav>
);

const BackLink = ({ to, label }) => (
  <Link to={to} className={`inline-flex min-h-10 w-fit items-center gap-1.5 rounded-full px-2 text-[13px] font-bold text-[#d6008a] hover:text-[#9d0063] ${FOCUS_RING}`}>
    <ArrowLeft size={15} aria-hidden="true" /> {label}
  </Link>
);

/**
 * /profile/network/members/:userId: the dashboard of someone in the logged-in member's downline (any depth), read-only.
 * The API answers 404 for anyone outside it.
 */
const DownlineDashboardPage = () => {
  const { userId } = useParams();
  const [period, setPeriod] = useState("30d");
  const { data: response, isLoading, isError, error, isFetching, refetch } = useGetMemberDashboard(userId, period);
  const data = response?.data;
  usePageTitle(data ? `${data.me.firstName}'s dashboard` : "Team member");

  if (isLoading) return <DashboardSkeleton />;
  if (isError && !data) {
    const notFound = error?.response?.status === 404 || error?.response?.status === 400;
    return (
      <div className="flex flex-col gap-3">
        <BackLink to={FRONTEND_ROUTES.PROFILE} label="Back to your dashboard" />
        {notFound ? (
          <NotInNetwork title="This member isn't in your team" hint="You can open the dashboards of people in your own team only." />
        ) : (
          <SectionError message="We couldn't load this dashboard." onRetry={refetch} isRetrying={isFetching} />
        )}
      </div>
    );
  }

  const { path } = data.viewer;
  const parent = path[path.length - 1];

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <BackLink
          to={parent ? memberDashboardPath(parent.userId) : FRONTEND_ROUTES.PROFILE}
          label={parent ? `Back to ${parent.firstName}` : "Back to your dashboard"}
        />
        <Breadcrumb path={path} member={data.me} />
      </div>
      <MemberDashboardView data={data} period={period} onPeriodChange={setPeriod} isFetching={isFetching} onRefresh={() => refetch()} />
    </div>
  );
};

export default DownlineDashboardPage;
