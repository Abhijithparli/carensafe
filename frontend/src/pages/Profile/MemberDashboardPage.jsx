import { useState } from "react";
import SectionError from "../../components/Home/SectionError";
import MemberDashboardView, { DashboardSkeleton, NotInNetwork } from "../../components/Network/MemberDashboardView";
import { useGetMyDashboard } from "../../hooks/Network/NetworkHooks";
import { usePageTitle } from "../../hooks/common/usePageTitle";

/**
 * Profile › Dashboard for network accounts: their own earnings, payouts and team (MemberDashboardView). Team members
 * in the lists open their dashboards (DownlineDashboardPage).
 */
const MemberDashboardPage = () => {
  usePageTitle("My Dashboard");
  const [period, setPeriod] = useState("30d");
  const { data: response, isLoading, isError, error, isFetching, refetch } = useGetMyDashboard(period);
  const data = response?.data;

  if (isLoading) return <DashboardSkeleton />;
  if (isError && !data) {
    if (error?.response?.status === 404) {
      return <NotInNetwork title="You're not in the network yet" hint="Your sponsor or our team will add you." />;
    }
    return <SectionError message="We couldn't load your dashboard." onRetry={refetch} isRetrying={isFetching} />;
  }

  return <MemberDashboardView data={data} period={period} onPeriodChange={setPeriod} isFetching={isFetching} onRefresh={() => refetch()} />;
};

export default MemberDashboardPage;
