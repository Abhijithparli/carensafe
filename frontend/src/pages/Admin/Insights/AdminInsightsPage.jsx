import { useState } from "react";
import {
  AlertTriangle,
  Banknote,
  Boxes,
  CircleSlash,
  Coins,
  Gauge,
  HandCoins,
  IndianRupee,
  Network,
  PackageCheck,
  PackageOpen,
  PackageX,
  ReceiptText,
  RefreshCw,
  RotateCcw,
  ShieldBan,
  ShoppingCart,
  Undo2,
  UserPlus,
  Users,
  Wallet,
} from "lucide-react";
import PanelCard from "../../../components/Admin/Dashboard/PanelCard";
import RevenueAreaChart from "../../../components/Admin/Charts/RevenueAreaChart";
import TimelineBarChart from "../../../components/Admin/Charts/TimelineBarChart";
import PaymentDonut from "../../../components/Admin/Charts/PaymentDonut";
import {
  AttentionTile,
  CategoryBarChart,
  ChartDataTable,
  ChartLegend,
  Figure,
  KpiTile,
  PanelEmpty,
  RankList,
  Section,
  SectionLink,
  SegmentBar,
} from "../../../components/Admin/Insights/insightsUi";
import { ADMIN_SECONDARY_BUTTON } from "../../../components/Admin/Orders/adminOrderStyles";
import { memberName, roleStyle } from "../../../components/Admin/Network/networkStyles";
import { useGetAdminInsights } from "../../../hooks/Admin/ReportHooks";
import { usePageTitle } from "../../../hooks/common/usePageTitle";
import { FRONTEND_ROUTES } from "../../../constants/frontendRoutes";
import { CHART_COLORS, SERIES_COLORS, formatCompactPrice, formatMoney, formatRange } from "../../../utils/report";
import { formatPaise } from "../../../utils/wallet";

const PERIODS = [
  { value: "7d", label: "7 days" },
  { value: "30d", label: "30 days" },
  { value: "90d", label: "90 days" },
  { value: "12m", label: "12 months" },
];

// Series colours follow the entity, in the validated order (see utils/report SERIES_COLORS)
const [INDIGO, ORANGE, AQUA, YELLOW] = SERIES_COLORS;
const ORDER_SERIES = [
  { dataKey: "kept", name: "Kept", color: INDIGO },
  { dataKey: "cancelled", name: "Cancelled", color: ORANGE },
];
const SIGNUP_SERIES = [
  { dataKey: "direct", name: "Signed up directly", color: INDIGO },
  { dataKey: "referred", name: "Referred by a member", color: AQUA },
];
const BONUS_SERIES = [
  { dataKey: "toMembers", name: "Paid to members", color: INDIGO },
  { dataKey: "unallocated", name: "Kept by the company", color: YELLOW },
];
const REVENUE_SERIES = [{ dataKey: "net", name: "Net revenue", color: CHART_COLORS.net }];
const JOIN_SERIES = [{ dataKey: "joined", name: "Joined", color: INDIGO }];

const WALLET_SOURCES = {
  level_bonus: "Level bonus credited",
  bonus_payout: "Bonus paid out",
  refund: "Refunds to wallet",
  order_payment: "Spent on orders",
  topup: "Top-ups",
  adjustment: "Adjustments",
};

const count = (value) => (value ?? 0).toLocaleString("en-IN");
const percent = (value) => (value === null || value === undefined ? "—" : `${Math.round(value * 10) / 10}%`);
const paiseAxis = (value) => formatCompactPrice(value / 100);
const RoleDot = ({ role }) => <span aria-hidden="true" className={`h-2.5 w-2.5 shrink-0 rounded-full ${roleStyle(role).dot}`} />;

/**
 * Admin › Insights: the state of the whole system for a period (7 / 30 / 90 days, 12 months) against the period
 * before: what needs attention, headline KPIs, then sales & orders, customers, the network, level bonus, wallets
 * and inventory. Amounts follow India time; revenue counts delivered orders after returns.
 */
const AdminInsightsPage = () => {
  usePageTitle("Admin · Insights");
  const [period, setPeriod] = useState("30d");
  const { data: response, isLoading, isError, isFetching, refetch } = useGetAdminInsights(period);
  const data = response?.data;
  const loading = isLoading || !data;
  const previousLabel = data ? `the previous period (${formatRange(data.previousRange)})` : undefined;
  const k = data?.kpis;

  return (
    <div className="mx-auto max-w-7xl p-4 sm:p-6">
      {/* Header + period */}
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-[24px] font-bold leading-tight tracking-tight text-slate-900">
            <Gauge size={24} aria-hidden="true" className="text-indigo-600" /> Insights
          </h1>
          <p className="mt-1 text-[13.5px] text-slate-500">
            {data ? (
              <>
                {formatRange(data.range)} · compared with {formatRange(data.previousRange)}
              </>
            ) : (
              "The whole system at a glance."
            )}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div role="radiogroup" aria-label="Period" className="inline-flex rounded-xl bg-slate-100 p-1">
            {PERIODS.map((option) => (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={period === option.value}
                onClick={() => setPeriod(option.value)}
                className={`rounded-lg px-3.5 py-2 text-[13px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${
                  period === option.value ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
          <button type="button" onClick={() => refetch()} disabled={isFetching} className={ADMIN_SECONDARY_BUTTON}>
            <RefreshCw size={16} aria-hidden="true" className={isFetching ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>
      </div>

      {isError && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-100 bg-rose-50 px-5 py-4">
          <p className="flex items-center gap-2 text-[14px] font-bold text-rose-600">
            <AlertTriangle size={18} aria-hidden="true" /> Couldn't load the insights.
          </p>
          <button type="button" onClick={() => refetch()} disabled={isFetching} className="text-[13px] font-bold text-rose-600 hover:underline">
            {isFetching ? "Retrying…" : "Try again"}
          </button>
        </div>
      )}

      <div className={`space-y-10 transition-opacity ${isFetching && data ? "opacity-70" : ""}`}>
        {/* Needs attention now */}
        <Section id="attention" icon={AlertTriangle} title="Needs attention" description="Right now, whatever the period">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 2xl:grid-cols-6">
            <AttentionTile icon={PackageOpen} label="Waiting to ship" value={data?.attention.waitingToShip ?? 0} display={loading ? "…" : undefined} to={FRONTEND_ROUTES.ADMIN_ORDERS} warn />
            <AttentionTile icon={RotateCcw} label="Return requests" value={data?.attention.openReturns ?? 0} display={loading ? "…" : undefined} to={FRONTEND_ROUTES.ADMIN_RETURNS} warn />
            <AttentionTile icon={PackageX} label="Out of stock" value={data?.attention.outOfStock ?? 0} display={loading ? "…" : undefined} to={FRONTEND_ROUTES.ADMIN_PRODUCTS} warn />
            <AttentionTile
              icon={Boxes}
              label={`Low stock (≤ ${data?.inventory.lowStockThreshold ?? 10})`}
              value={data?.attention.lowStock ?? 0}
              display={loading ? "…" : undefined}
              to={FRONTEND_ROUTES.ADMIN_PRODUCTS}
              warn
            />
            <AttentionTile
              icon={HandCoins}
              label={data ? `Bonus owed · ${data.attention.bonusOwedMembers} ${data.attention.bonusOwedMembers === 1 ? "member" : "members"}` : "Bonus owed"}
              value={data?.attention.bonusOwedPaise ?? 0}
              display={loading ? "…" : formatPaise(data.attention.bonusOwedPaise)}
              to={FRONTEND_ROUTES.ADMIN_BONUS_PAYOUTS}
              warn
            />
            <AttentionTile icon={ShieldBan} label="Blocked members" value={data?.attention.blockedMembers ?? 0} display={loading ? "…" : undefined} to={FRONTEND_ROUTES.ADMIN_NETWORK} />
          </div>
        </Section>

        {/* Headline KPIs */}
        <Section id="kpis" icon={Gauge} title="Key numbers" description="This period, with the change against the period before">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
            <KpiTile icon={IndianRupee} tone="bg-indigo-50 text-indigo-600" label="Net revenue" hint="Delivered, after returns" value={k && formatMoney(k.netRevenue.value)} kpi={k?.netRevenue} previousLabel={previousLabel} loading={loading} />
            <KpiTile icon={ShoppingCart} tone="bg-sky-50 text-sky-600" label="Orders placed" hint="Any outcome" value={k && count(k.ordersPlaced.value)} kpi={k?.ordersPlaced} previousLabel={previousLabel} loading={loading} />
            <KpiTile icon={PackageCheck} tone="bg-emerald-50 text-emerald-600" label="Delivered orders" hint="Counted as sales" value={k && count(k.deliveredOrders.value)} kpi={k?.deliveredOrders} previousLabel={previousLabel} loading={loading} />
            <KpiTile icon={ReceiptText} tone="bg-violet-50 text-violet-600" label="Avg. order value" hint="Net revenue ÷ delivered orders" value={k && formatMoney(k.avgOrderValue.value)} kpi={k?.avgOrderValue} previousLabel={previousLabel} loading={loading} />
            <KpiTile icon={Users} tone="bg-amber-50 text-amber-600" label="Buyers" hint="Customers who placed an order" value={k && count(k.buyers.value)} kpi={k?.buyers} previousLabel={previousLabel} loading={loading} />
            <KpiTile icon={UserPlus} tone="bg-rose-50 text-rose-600" label="New customers" hint="Sign-ups" value={k && count(k.newCustomers.value)} kpi={k?.newCustomers} previousLabel={previousLabel} loading={loading} />
            <KpiTile icon={Network} tone="bg-indigo-50 text-indigo-600" label="New network members" hint="Joined the tree" value={k && count(k.newMembers.value)} kpi={k?.newMembers} previousLabel={previousLabel} loading={loading} />
            <KpiTile icon={Coins} tone="bg-amber-50 text-amber-600" label="Level bonus generated" hint="To members + kept by company" value={k && formatPaise(k.bonusGenerated.value)} kpi={k?.bonusGenerated} previousLabel={previousLabel} loading={loading} />
            <KpiTile icon={CircleSlash} tone="bg-slate-100 text-slate-600" label="Cancellation rate" hint="Of orders placed" value={k && percent(k.cancellationRate.value)} kpi={k?.cancellationRate} upIsBad previousLabel={previousLabel} loading={loading} />
            <KpiTile icon={Undo2} tone="bg-slate-100 text-slate-600" label="Return rate" hint="Of units delivered" value={k && percent(k.returnRate.value)} kpi={k?.returnRate} upIsBad previousLabel={previousLabel} loading={loading} />
          </div>
        </Section>

        {/* Sales & orders */}
        <Section id="sales" icon={IndianRupee} title="Sales & orders" action={<SectionLink to={FRONTEND_ROUTES.ADMIN_SALES_REPORTS}>Sales report</SectionLink>}>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <PanelCard className="lg:col-span-2" title="Net revenue" subtitle={data ? `${formatMoney(data.sales.summary.net)} from delivered orders, after returns` : "From delivered orders, after returns"}>
              <div className="h-64">
                {loading ? <PanelEmpty loading /> : data.sales.summary.net || data.sales.summary.returnedAmount ? <RevenueAreaChart data={data.sales.timeline} /> : <PanelEmpty icon={IndianRupee} title="No delivered sales in this period" />}
              </div>
              {data && <ChartDataTable data={data.sales.timeline} series={REVENUE_SERIES} formatValue={(value) => formatMoney(value)} />}
            </PanelCard>
            <PanelCard title="Where the money went" subtitle="Delivered orders in this period">
              {loading ? (
                <PanelEmpty loading />
              ) : (
                <dl className="flex flex-col gap-2.5 text-[13px]">
                  {[
                    ["Order value (gross)", formatMoney(data.sales.summary.gross)],
                    ["Discounts given", `− ${formatMoney(data.sales.summary.discount)}`],
                    ["Shipping charged", formatMoney(data.sales.summary.shipping)],
                    ["Returned", `− ${formatMoney(data.sales.summary.returnedAmount)}`],
                  ].map(([label, value]) => (
                    <div key={label} className="flex justify-between gap-3 border-b border-dashed border-slate-100 pb-2">
                      <dt className="text-slate-600">{label}</dt>
                      <dd className="font-semibold tabular-nums text-slate-800">{value}</dd>
                    </div>
                  ))}
                  <div className="flex justify-between gap-3 pt-1">
                    <dt className="font-bold text-slate-800">Net revenue</dt>
                    <dd className="text-[16px] font-extrabold tabular-nums text-slate-900">{formatMoney(data.sales.summary.net)}</dd>
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3">
                    <Figure label="Units kept" value={count(data.sales.summary.units)} />
                    <Figure label="Units returned" value={count(data.sales.summary.unitsReturned)} />
                  </div>
                </dl>
              )}
            </PanelCard>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <PanelCard
              className="lg:col-span-2"
              title="Orders placed"
              subtitle={data ? `${count(data.orders.outcomes.placed)} placed · ${count(data.orders.outcomes.cancelled)} cancelled` : "Kept and cancelled"}
              action={<ChartLegend series={ORDER_SERIES} />}
            >
              <div className="h-60">
                {loading ? <PanelEmpty loading /> : data.orders.outcomes.placed ? <TimelineBarChart data={data.orders.timeline} series={ORDER_SERIES} /> : <PanelEmpty icon={ShoppingCart} title="No orders placed in this period" />}
              </div>
              {data && <ChartDataTable data={data.orders.timeline} series={ORDER_SERIES} />}
            </PanelCard>
            <div className="flex flex-col gap-6">
              <PanelCard title="What happened to them" subtitle="Orders placed in this period, by where they are now">
                {loading ? (
                  <PanelEmpty loading />
                ) : (
                  <SegmentBar
                    emptyText="No orders placed in this period"
                    segments={[
                      { key: "delivered", label: "Delivered", value: data.orders.outcomes.delivered, color: INDIGO },
                      { key: "returned", label: "Returned (fully or partly)", value: data.orders.outcomes.returned, color: ORANGE },
                      { key: "in_progress", label: "Still in progress", value: data.orders.outcomes.in_progress, color: AQUA },
                      { key: "cancelled", label: "Cancelled", value: data.orders.outcomes.cancelled, color: YELLOW },
                    ]}
                  />
                )}
              </PanelCard>
              <PanelCard title="Payment methods" subtitle="Orders placed in this period">
                {loading ? <PanelEmpty loading /> : data.orders.byPaymentMethod.length ? <PaymentDonut data={data.orders.byPaymentMethod} /> : <PanelEmpty icon={Banknote} title="No orders yet" />}
              </PanelCard>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <PanelCard title="Who's buying" subtitle="Net revenue by buyer, delivered in this period">
              {loading ? (
                <PanelEmpty loading />
              ) : (
                <SegmentBar
                  format={formatMoney}
                  emptyText="No delivered sales in this period"
                  segments={[
                    { key: "network", label: "Network members & referred customers", value: data.sales.byBuyerType.network, color: INDIGO },
                    { key: "direct", label: "Other customers", value: data.sales.byBuyerType.direct, color: AQUA },
                  ]}
                />
              )}
              {data && (
                <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3">
                  <Figure label="Open return requests" value={count(data.orders.returns.open)} />
                  <Figure label="Items received back" value={count(data.orders.returns.received)} hint="Returns completed this period" />
                </div>
              )}
            </PanelCard>
            <PanelCard title="Top products" subtitle="Units kept, delivered in this period">
              {loading ? (
                <PanelEmpty loading />
              ) : (
                <RankList
                  emptyText="No delivered sales in this period"
                  rows={data.sales.topProducts.map((product) => ({
                    key: product.productId,
                    label: product.name,
                    sub: formatMoney(product.revenue),
                    value: product.units,
                    display: `${count(product.units)} units`,
                  }))}
                />
              )}
            </PanelCard>
          </div>
        </Section>

        {/* Customers */}
        <Section id="customers" icon={Users} title="Customers" action={<SectionLink to={FRONTEND_ROUTES.ADMIN_USERS}>Users</SectionLink>}>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <PanelCard
              className="lg:col-span-2"
              title="Sign-ups"
              subtitle={data ? `${count(data.customers.newInPeriod)} new customers · ${count(data.customers.referredInPeriod)} through a referral` : "New customers"}
              action={<ChartLegend series={SIGNUP_SERIES} />}
            >
              <div className="h-60">
                {loading ? <PanelEmpty loading /> : data.customers.newInPeriod ? <TimelineBarChart data={data.customers.timeline} series={SIGNUP_SERIES} /> : <PanelEmpty icon={UserPlus} title="No sign-ups in this period" />}
              </div>
              {data && <ChartDataTable data={data.customers.timeline} series={SIGNUP_SERIES} />}
            </PanelCard>
            <PanelCard title="Customer base" subtitle="All time, and buying this period">
              {loading ? (
                <PanelEmpty loading />
              ) : (
                <div className="flex flex-col gap-5">
                  <div className="grid grid-cols-2 gap-4">
                    <Figure label="Customers" value={count(data.customers.total)} hint={`${count(data.customers.blocked)} blocked`} />
                    <Figure label="Came through a referral" value={percent(data.customers.total ? (data.customers.referred / data.customers.total) * 100 : null)} hint={`${count(data.customers.referred)} customers`} />
                    <Figure label="Bought this period" value={count(data.customers.buyers)} hint={`${count(data.customers.returningBuyers)} had ordered before`} />
                    <Figure label="Repeat buyers" value={percent(data.customers.repeatRate)} hint={`of ${count(data.customers.everBought)} who ever ordered`} />
                  </div>
                  <SegmentBar
                    emptyText="No buyers in this period"
                    segments={[
                      { key: "returning", label: "Returning buyers", value: data.customers.returningBuyers, color: INDIGO },
                      { key: "first", label: "First-time buyers", value: data.customers.buyers - data.customers.returningBuyers, color: AQUA },
                    ]}
                  />
                </div>
              )}
            </PanelCard>
          </div>
        </Section>

        {/* Network */}
        <Section id="network" icon={Network} title="Network" action={<SectionLink to={FRONTEND_ROUTES.ADMIN_NETWORK}>Network</SectionLink>}>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
            {[
              ["Members", data && count(data.network.members)],
              ["Joined this period", data && count(data.network.joinedInPeriod)],
              ["Tree levels", data && count(data.network.levels)],
              ["Top-level members", data && count(data.network.topLevel)],
              ["Referred customers in tree", data && count(data.network.referredCustomers)],
            ].map(([label, value]) => (
              <div key={label} className="rounded-2xl border border-slate-100 bg-white px-4 py-3 shadow-sm">
                {loading ? <span className="block h-6 w-12 animate-pulse rounded bg-slate-100" /> : <p className="text-[20px] font-extrabold tabular-nums text-slate-800">{value}</p>}
                <p className="text-[12px] font-semibold text-slate-500">{label}</p>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <PanelCard className="lg:col-span-2" title="New members" subtitle="Joining the tree over time">
              <div className="h-56">
                {loading ? <PanelEmpty loading /> : data.network.joinedInPeriod ? <TimelineBarChart data={data.network.timeline} series={JOIN_SERIES} /> : <PanelEmpty icon={Network} title="Nobody joined in this period" />}
              </div>
              {data && <ChartDataTable data={data.network.timeline} series={JOIN_SERIES} />}
            </PanelCard>
            <PanelCard title="Members by role" subtitle="Highest rank first, right now">
              {loading ? (
                <PanelEmpty loading />
              ) : (
                <RankList
                  emptyText="No roles yet"
                  rows={data.network.byRole.map((role) => ({
                    key: role._id,
                    label: role.name,
                    sub: role.blocked ? `${role.blocked} blocked` : `rank ${role.rank}`,
                    value: role.members,
                    display: count(role.members),
                    marker: <RoleDot role={role} />,
                  }))}
                />
              )}
            </PanelCard>
          </div>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <PanelCard title="Members per level" subtitle="Level 1 is the top of the tree">
              <div className="h-56">
                {loading ? (
                  <PanelEmpty loading />
                ) : data.network.byLevel.length ? (
                  <CategoryBarChart data={data.network.byLevel} xKey="level" dataKey="members" name="Members" formatX={(level) => `L${level}`} title={(level) => `Level ${level}`} />
                ) : (
                  <PanelEmpty icon={Network} title="No members yet" />
                )}
              </div>
              {data && (
                <ChartDataTable
                  data={data.network.byLevel.map((row) => ({ ...row, key: row.level }))}
                  series={[{ dataKey: "members", name: "Members" }]}
                  keyLabel="Level"
                  formatKey={(level) => `Level ${level}`}
                />
              )}
            </PanelCard>
            <PanelCard title="Largest teams" subtitle="Everyone below them in the tree">
              {loading ? (
                <PanelEmpty loading />
              ) : (
                <RankList
                  emptyText="Nobody has a team yet"
                  rows={data.network.topSponsors.map((sponsor) => ({
                    key: sponsor.userId,
                    label: memberName(sponsor),
                    sub: `${sponsor.role.name} · ${count(sponsor.direct)} direct`,
                    value: sponsor.team,
                    display: `${count(sponsor.team)} members`,
                    marker: <RoleDot role={sponsor.role} />,
                  }))}
                />
              )}
            </PanelCard>
          </div>
        </Section>

        {/* Level bonus */}
        <Section id="bonus" icon={Coins} title="Level bonus" action={<SectionLink to={FRONTEND_ROUTES.ADMIN_BONUS_PAYOUTS}>Bonus payouts</SectionLink>}>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <PanelCard className="lg:col-span-2" title="Bonus generated" subtitle="By the orders placed in this period" action={<ChartLegend series={BONUS_SERIES} />}>
              <div className="h-60">
                {loading ? (
                  <PanelEmpty loading />
                ) : data.bonus.toMembersPaise + data.bonus.unallocatedPaise ? (
                  <TimelineBarChart data={data.bonus.timeline} series={BONUS_SERIES} formatValue={(value) => formatPaise(value)} formatAxis={paiseAxis} />
                ) : (
                  <PanelEmpty icon={Coins} title="No level bonus in this period" hint="Bonus is generated when a referred customer's order is confirmed." />
                )}
              </div>
              {data && <ChartDataTable data={data.bonus.timeline} series={BONUS_SERIES} formatValue={(value) => formatPaise(value)} />}
            </PanelCard>
            <PanelCard title="Bonus at a glance">
              {loading ? (
                <PanelEmpty loading />
              ) : (
                <div className="grid grid-cols-2 gap-4">
                  <Figure label="To members" value={formatPaise(data.bonus.toMembersPaise)} hint={`${count(data.bonus.earners)} earners`} />
                  <Figure label="Kept by company" value={formatPaise(data.bonus.unallocatedPaise)} hint="No higher role above" />
                  <Figure label="Paid out" value={formatPaise(data.bonus.paidOutPaise)} hint={`${count(data.bonus.payouts)} payouts this period`} />
                  <Figure label="Owed now" value={formatPaise(data.bonus.owedPaise)} hint={`${count(data.bonus.owedMembers)} members, all time`} />
                  <div className="col-span-2 rounded-xl bg-slate-50 p-3">
                    <Figure label="Bonus as a share of net revenue" value={percent(data.bonus.shareOfRevenue)} hint="Bonus generated ÷ delivered revenue, same period" />
                  </div>
                </div>
              )}
            </PanelCard>
          </div>
          <PanelCard title="Top earners" subtitle="Bonus earned in this period">
            {loading ? (
              <PanelEmpty loading />
            ) : (
              <RankList
                emptyText="No bonus earned in this period"
                rows={data.bonus.topEarners.map((earner) => ({
                  key: earner.userId,
                  label: memberName(earner),
                  sub: `${earner.role?.name || "Left the network"} · ${count(earner.bonuses)} ${earner.bonuses === 1 ? "bonus" : "bonuses"}`,
                  value: earner.earnedPaise,
                  display: formatPaise(earner.earnedPaise),
                  marker: earner.role ? <RoleDot role={earner.role} /> : null,
                }))}
              />
            )}
          </PanelCard>
        </Section>

        {/* Wallets & inventory */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-6">
          <Section id="wallets" icon={Wallet} title="Wallets">
            <PanelCard title="Wallet money" subtitle="Balances now, movements this period">
              {loading ? (
                <PanelEmpty loading />
              ) : (
                <div className="flex flex-col gap-4">
                  <div className="grid grid-cols-2 gap-4">
                    <Figure label="Held in wallets" value={formatPaise(data.wallets.balancePaise)} hint="What customers could spend" />
                    <Figure label="Wallets with money" value={count(data.wallets.fundedWallets)} />
                  </div>
                  {data.wallets.flows.length ? (
                    <ul className="divide-y divide-slate-100 rounded-xl border border-slate-100">
                      {data.wallets.flows.map((flow) => (
                        <li key={`${flow.source}:${flow.type}`} className="flex items-center justify-between gap-3 px-3 py-2 text-[13px]">
                          <span className="text-slate-600">
                            {WALLET_SOURCES[flow.source] || flow.source} <span className="text-slate-400">· {count(flow.count)}</span>
                          </span>
                          <span className={`font-bold tabular-nums ${flow.type === "credit" ? "text-emerald-700" : "text-slate-800"}`}>
                            {flow.type === "credit" ? "+" : "−"} {formatPaise(flow.amountPaise)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-[13px] text-slate-400">No wallet movements in this period.</p>
                  )}
                </div>
              )}
            </PanelCard>
          </Section>
          <Section id="inventory" icon={Boxes} title="Inventory" action={<SectionLink to={FRONTEND_ROUTES.ADMIN_PRODUCTS}>Products</SectionLink>}>
            <PanelCard title="Stock" subtitle="Right now, active products only">
              {loading ? (
                <PanelEmpty loading />
              ) : (
                <div className="flex flex-col gap-4">
                  <div className="grid grid-cols-2 gap-4">
                    <Figure label="Products on sale" value={count(data.inventory.activeProducts)} hint={`${count(data.inventory.hiddenProducts)} hidden`} />
                    <Figure label="Variants" value={count(data.inventory.variants)} />
                    <Figure label="Units in stock" value={count(data.inventory.units)} />
                    <Figure label="Stock value" value={formatMoney(data.inventory.stockValue)} hint="At selling price" />
                  </div>
                  <SegmentBar
                    emptyText="No active variants"
                    segments={[
                      { key: "ok", label: "In stock", value: Math.max(data.inventory.variants - data.inventory.lowStock - data.inventory.outOfStock, 0), color: INDIGO },
                      { key: "low", label: `Low (≤ ${data.inventory.lowStockThreshold})`, value: data.inventory.lowStock, color: ORANGE },
                      { key: "out", label: "Out of stock", value: data.inventory.outOfStock, color: AQUA },
                    ]}
                  />
                </div>
              )}
            </PanelCard>
          </Section>
        </div>
      </div>
    </div>
  );
};

export default AdminInsightsPage;
