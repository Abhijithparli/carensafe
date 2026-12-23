import { Link } from "react-router-dom";
import { ArrowRight, CalendarDays, ChevronRight, Coins, IndianRupee, Network, Receipt, RefreshCw, ShoppingBag, UserPlus, UserRound, Users } from "lucide-react";
import UserAvatar from "../common/UserAvatar";
import Panel from "../Profile/Panel";
import PanelSkeleton from "../Profile/PanelSkeleton";
import ReferralCard from "./ReferralCard";
import TimelineBarChart from "../Admin/Charts/TimelineBarChart";
import { CategoryBarChart, ChangePill, ChartDataTable, ChartLegend, PanelEmpty, RankList } from "../Admin/Insights/insightsUi";
import { roleStyle } from "../Admin/Network/networkStyles";
import { FRONTEND_ROUTES, memberDashboardPath } from "../../constants/frontendRoutes";
import { BRAND_GRADIENT, FOCUS_RING } from "../../constants/customerTheme";
import { SERIES_COLORS, formatCompactPrice, formatMoney, formatRange } from "../../utils/report";
import { formatPaise } from "../../utils/wallet";
import { formatDate } from "../../utils/date";

const CARD = "rounded-2xl border border-slate-100 bg-white shadow-[0_4px_18px_-12px_rgba(59,42,138,0.18)]";
const PANEL_LINK = `inline-flex min-h-10 items-center gap-1 rounded-full px-2 text-[13px] font-bold text-[#d6008a] hover:text-[#9d0063] ${FOCUS_RING}`;

const PERIODS = [
  { value: "7d", label: "7 days" },
  { value: "30d", label: "30 days" },
  { value: "90d", label: "90 days" },
  { value: "12m", label: "12 months" },
];

// Series colours follow the entity, in the validated order (utils/report SERIES_COLORS)
const [INDIGO, , AQUA] = SERIES_COLORS;
const JOIN_SERIES = [{ dataKey: "joined", name: "Joined", color: INDIGO }];
const LEVEL_SERIES = [{ dataKey: "count", name: "Members", color: INDIGO }];

const count = (value) => (value ?? 0).toLocaleString("en-IN");
const paiseAxis = (value) => formatCompactPrice(value / 100);
const fullName = (person) => [person?.firstName, person?.lastName].filter(Boolean).join(" ");
const plural = (n, word) => `${count(n)} ${word}${n === 1 ? "" : "s"}`;
const RoleDot = ({ role }) => <span aria-hidden="true" className={`h-2.5 w-2.5 shrink-0 rounded-full ${roleStyle(role).dot}`} />;

// The wording for the member's own dashboard, or for one of their downline (viewing someone else)
const wordsFor = (viewing, firstName) =>
  viewing
    ? { your: "their", Your: "Their", you: "them", earn: "They earn", numbers: `${firstName}'s numbers`, owed: "Owed" }
    : { your: "your", Your: "Your", you: "you", earn: "You earn", numbers: "Your numbers", owed: "Owed to you" };

const Hero = ({ me, sponsor, lifetime, words, viewer }) => (
  <section className={`relative overflow-hidden rounded-3xl p-5 text-white sm:p-7 ${BRAND_GRADIENT}`}>
    <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex min-w-0 items-center gap-4 sm:gap-5">
        <UserAvatar user={me} className="h-16 w-16 text-[22px] ring-4 ring-white/30 sm:h-20 sm:w-20 sm:text-[26px]" />
        <div className="min-w-0">
          <h1 className="text-[22px] font-extrabold leading-tight sm:text-[28px]">{viewer ? fullName(me) : `Hello, ${me.firstName}`}</h1>
          <p className="mt-1.5 flex flex-wrap gap-1.5">
            <span className="rounded-full bg-white/20 px-3 py-1 text-[12px] font-bold">{me.role.name}</span>
            {viewer && <span className="rounded-full bg-white/20 px-3 py-1 text-[12px] font-bold">Level {viewer.level} in your team</span>}
          </p>
          <ul className="mt-2 flex flex-col gap-1 text-[13px] text-white/85 sm:flex-row sm:flex-wrap sm:gap-x-4">
            <li className="flex items-center gap-1.5">
              <UserRound size={14} aria-hidden="true" className="shrink-0" />
              {sponsor ? (
                <span>
                  Sponsor: <strong className="text-white">{fullName(sponsor)}</strong>
                </span>
              ) : (
                "Top-level member"
              )}
            </li>
            <li className="flex items-center gap-1.5">
              <CalendarDays size={14} aria-hidden="true" className="shrink-0" />
              Joined {formatDate(me.joinedAt)}
            </li>
          </ul>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 rounded-2xl bg-white/10 p-3 sm:gap-4 sm:p-4 lg:min-w-[420px]">
        <div className="min-w-0">
          <p className="text-[11.5px] font-semibold text-white/75 sm:text-[12px]">{words.owed}</p>
          <p className="truncate text-[20px] font-extrabold tabular-nums sm:text-[26px]">{formatPaise(lifetime.owedPaise)}</p>
        </div>
        <div className="min-w-0">
          <p className="text-[11.5px] font-semibold text-white/75 sm:text-[12px]">Paid out</p>
          <p className="truncate text-[20px] font-extrabold tabular-nums sm:text-[26px]">{formatPaise(lifetime.paidPaise)}</p>
        </div>
        <div className="min-w-0">
          <p className="text-[11.5px] font-semibold text-white/75 sm:text-[12px]">Earned in all</p>
          <p className="truncate text-[20px] font-extrabold tabular-nums sm:text-[26px]">{formatPaise(lifetime.earnedPaise)}</p>
        </div>
      </div>
    </div>
  </section>
);

const PeriodSwitch = ({ period, onChange }) => (
  <div role="radiogroup" aria-label="Period" className="grid flex-1 grid-cols-4 rounded-full border border-pink-100 bg-white p-1 sm:inline-flex sm:flex-none">
    {PERIODS.map((option) => (
      <button
        key={option.value}
        type="button"
        role="radio"
        aria-checked={period === option.value}
        onClick={() => onChange(option.value)}
        className={`min-h-9 whitespace-nowrap rounded-full px-2 text-[12.5px] font-bold transition-colors sm:px-3.5 sm:text-[13px] ${FOCUS_RING} ${
          period === option.value ? `${BRAND_GRADIENT} text-white shadow-sm` : "text-slate-500 hover:text-[#d6008a]"
        }`}
      >
        {option.label}
      </button>
    ))}
  </div>
);

const KpiTile = ({ icon: Icon, label, hint, value, kpi, previousLabel }) => (
  <div className={`${CARD} min-w-0 p-4`}>
    <div className="flex items-center justify-between gap-2">
      <span aria-hidden="true" className="flex h-10 w-10 items-center justify-center rounded-full bg-[#fff5fa] text-[#d6008a]">
        <Icon size={19} />
      </span>
      {kpi && <ChangePill change={kpi.change} previousLabel={previousLabel} />}
    </div>
    <p className="mt-3 truncate text-[22px] font-extrabold leading-none tabular-nums text-[#1e1a3a]">{value}</p>
    <p className="mt-2 text-[12.5px] font-semibold text-slate-500">{label}</p>
    {hint && <p className="text-[11.5px] leading-snug text-slate-400">{hint}</p>}
  </div>
);

// A short list of people / bonuses / payouts
const ListRows = ({ rows, emptyText }) =>
  rows.length ? (
    <ul className="divide-y divide-slate-100">{rows}</ul>
  ) : (
    <p className="py-6 text-center text-[13px] text-slate-400">{emptyText}</p>
  );

// A team member row that opens their dashboard
const MemberLink = ({ member, children }) => (
  <li>
    <Link
      to={memberDashboardPath(member.userId)}
      aria-label={`Open ${fullName(member)}'s dashboard`}
      className={`group -mx-2 flex items-center gap-3 rounded-xl px-2 py-2.5 transition-colors hover:bg-[#fff5fa] ${FOCUS_RING}`}
    >
      {children}
      <ChevronRight size={16} aria-hidden="true" className="shrink-0 text-slate-300 transition-colors group-hover:text-[#d6008a]" />
    </Link>
  </li>
);

const BonusStatus = ({ status }) =>
  status === "paid" ? (
    <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">Paid</span>
  ) : (
    <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-amber-700">Owed</span>
  );

export const DashboardSkeleton = () => (
  <div className="flex flex-col gap-4">
    <div className="h-44 animate-pulse rounded-3xl bg-slate-100" />
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {Array.from({ length: 4 }, (_, i) => (
        <div key={i} className="h-32 animate-pulse rounded-2xl bg-slate-100" />
      ))}
    </div>
    <PanelSkeleton lines={5} />
  </div>
);

export const NotInNetwork = ({ title, hint }) => (
  <div className={`${CARD} flex flex-col items-center px-6 py-14 text-center`}>
    <Network size={36} className="text-pink-300" aria-hidden="true" />
    <p className="mt-3 text-[16px] font-extrabold text-[#1e1a3a]">{title}</p>
    {hint && <p className="mt-1 text-[13px] text-slate-500">{hint}</p>}
  </div>
);

/**
 * A member dashboard: what they've earned and what's owed, how their team is growing and buying, and who's new — for
 * a period, against the period before. India time; bonus amounts are paise. `data.viewer` is set when a member is
 * looking at someone in their downline: the wording changes and links to the viewer's own pages are left out.
 * Team members in the lists open their own dashboard.
 */
const MemberDashboardView = ({ data, period, onPeriodChange, isFetching, onRefresh }) => {
  const { me, sponsor, referral, kpis, earnings, team, viewer } = data;
  const viewing = Boolean(viewer);
  const w = wordsFor(viewing, me.firstName);
  const previousLabel = `the previous ${PERIODS.find((p) => p.value === data.period)?.label || "period"} (${formatRange(data.previousRange)})`;
  const levelData = team.byLevel.map((row) => ({ key: row.level, count: row.count }));
  const earningSeries = [
    { dataKey: "own", name: `${w.Your} role's bonus`, color: INDIGO },
    { dataKey: "compressed", name: `Passed up to ${w.you}`, color: AQUA },
  ];
  const panelLink = (label) =>
    viewing ? undefined : (
      <Link to={FRONTEND_ROUTES.MY_NETWORK} className={PANEL_LINK}>
        {label} <ArrowRight size={14} aria-hidden="true" />
      </Link>
    );

  return (
    <div className="flex flex-col gap-4">
      <Hero me={me} sponsor={sponsor} lifetime={earnings.lifetime} words={w} viewer={viewer} />

      {referral && <ReferralCard referral={referral} />}

      {/* Period */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-[18px] font-extrabold text-[#1e1a3a]">{w.numbers}</h2>
          <p className="text-[12.5px] text-slate-500">
            {formatRange(data.range)} · compared with {formatRange(data.previousRange)}
          </p>
        </div>
        <div className="flex w-full items-center gap-2 sm:w-auto">
          <PeriodSwitch period={period} onChange={onPeriodChange} />
          <button
            type="button"
            onClick={onRefresh}
            disabled={isFetching}
            aria-label="Refresh"
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-pink-100 bg-white text-[#d6008a] hover:bg-[#fff5fa] disabled:opacity-60 ${FOCUS_RING}`}
          >
            <RefreshCw size={16} aria-hidden="true" className={isFetching ? "animate-spin" : ""} />
          </button>
        </div>
      </div>

      <div className={`flex flex-col gap-4 transition-opacity ${isFetching ? "opacity-70" : ""}`}>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <KpiTile icon={Coins} label="Bonus earned" hint={`${formatPaise(earnings.inPeriod.compressedPaise)} passed up to ${w.you}`} value={formatPaise(kpis.earned.value)} kpi={kpis.earned} previousLabel={previousLabel} />
          <KpiTile icon={Receipt} label="Bonuses" hint={`From ${plural(earnings.inPeriod.orders, "order")}`} value={count(kpis.bonuses.value)} kpi={kpis.bonuses} previousLabel={previousLabel} />
          <KpiTile icon={UserPlus} label={`New in ${w.your} team`} hint={`${count(team.total)} in ${w.your} team now`} value={count(kpis.newTeamMembers.value)} kpi={kpis.newTeamMembers} previousLabel={previousLabel} />
          <KpiTile icon={ShoppingBag} label="Team sales" hint={`Delivered · ${plural(team.sales.orders, "order")}, ${plural(team.sales.buyers, "buyer")}`} value={formatMoney(kpis.teamSales.value)} kpi={kpis.teamSales} previousLabel={previousLabel} />
        </div>

        <div className="grid gap-4 xl:grid-cols-3">
          <Panel title="Earnings over time" description={`${w.Your} level bonus in this period`} className="xl:col-span-2">
            <ChartLegend series={earningSeries} />
            <div className="mt-3 h-60">
              {kpis.earned.value ? (
                <TimelineBarChart data={earnings.timeline} series={earningSeries} formatValue={(value) => formatPaise(value)} formatAxis={paiseAxis} />
              ) : (
                <PanelEmpty icon={Coins} title="No bonus in this period" hint={`${w.earn} when people in ${w.your} team buy.`} />
              )}
            </div>
            <ChartDataTable data={earnings.timeline} series={earningSeries} formatValue={(value) => formatPaise(value)} />
          </Panel>

          <Panel title="Payouts" description="Owed bonus is paid out by our team" action={panelLink("Full history")}>
            <ListRows
              emptyText="No payouts yet"
              rows={earnings.payouts.map((payout) => (
                <li key={payout._id} className="flex items-center justify-between gap-3 py-2.5">
                  <span className="min-w-0">
                    <span className="block text-[13.5px] font-semibold text-[#1e1a3a]">{formatDate(payout.createdAt)}</span>
                    <span className="block text-[12px] text-slate-500">{plural(payout.bonusCount, "bonus")}</span>
                  </span>
                  <span className="text-[14px] font-extrabold tabular-nums text-[#1e1a3a]">{formatPaise(payout.amountPaise)}</span>
                </li>
              ))}
            />
          </Panel>
        </div>

        <div className="grid gap-4 xl:grid-cols-2">
          <Panel title={`Where ${w.your} bonus came from`} description={`${w.Your} own orders, and how deep in ${w.your} team the buying happened (level 1 = ${w.your} direct members)`}>
            <RankList
              emptyText="No bonus in this period"
              rows={earnings.byTeamLevel.map((row) => ({
                key: row.level,
                label: row.level === 0 ? `${w.Your} own orders` : `Level ${row.level}`,
                sub: plural(row.bonuses, "bonus"),
                value: row.earnedPaise,
                display: formatPaise(row.earnedPaise),
              }))}
            />
          </Panel>
          <Panel title="Top products" description={`What earned ${w.you} the most in this period`}>
            <RankList
              emptyText="No bonus in this period"
              rows={earnings.byProduct.map((row) => ({
                key: row.productId,
                label: row.name,
                sub: plural(row.units, "unit"),
                value: row.earnedPaise,
                display: formatPaise(row.earnedPaise),
              }))}
            />
          </Panel>
        </div>

        <div className="grid gap-4 xl:grid-cols-2">
          <Panel title="Team growth" description={`People joining ${w.your} team in this period`}>
            <div className="h-56">
              {team.joinedInPeriod ? (
                <TimelineBarChart data={team.timeline} series={JOIN_SERIES} />
              ) : (
                <PanelEmpty icon={UserPlus} title="No one joined in this period" hint={viewing ? undefined : "Share your link to grow your team."} />
              )}
            </div>
            <ChartDataTable data={team.timeline} series={JOIN_SERIES} />
          </Panel>
          <Panel title={`${w.Your} team by level`} description={`${plural(team.total, "member")} · ${count(team.direct)} direct · ${plural(team.levels, "level")} deep`}>
            <div className="h-56">
              {team.total ? (
                <CategoryBarChart data={levelData} xKey="key" dataKey="count" name="Members" color={INDIGO} formatX={(level) => `L${level}`} title={(level) => `Level ${level}`} />
              ) : (
                <PanelEmpty icon={Users} title={`No one is in ${w.your} team yet`} />
              )}
            </div>
            <ChartDataTable data={levelData} series={LEVEL_SERIES} keyLabel="Level" formatKey={(level) => `Level ${level}`} />
          </Panel>
        </div>

        <div className="grid gap-4 xl:grid-cols-3">
          <Panel title="Team by role" description={`Everyone in ${w.your} team now`}>
            <RankList
              emptyText={`No one is in ${w.your} team yet`}
              rows={team.byRole.map((row) => ({ key: row.roleId, label: row.name, value: row.count, display: count(row.count), marker: <RoleDot role={row} /> }))}
            />
          </Panel>
          <Panel title={`${w.Your} direct members`} description="By the size of their own team · tap to open a dashboard">
            <ListRows
              emptyText="No direct members yet"
              rows={team.directMembers.map((member) => (
                <MemberLink key={member.userId} member={member}>
                  <span className="flex min-w-0 flex-1 items-center gap-2.5">
                    <RoleDot role={member.role} />
                    <span className="min-w-0">
                      <span className="block truncate text-[13.5px] font-semibold text-[#1e1a3a]">{fullName(member)}</span>
                      <span className="block truncate text-[12px] text-slate-500">{member.role.name}</span>
                    </span>
                  </span>
                  <span className="whitespace-nowrap text-[12.5px] font-bold tabular-nums text-slate-600">Team of {count(member.team)}</span>
                </MemberLink>
              ))}
            />
          </Panel>
          <Panel title="Newest members" action={panelLink("See the tree")}>
            <ListRows
              emptyText={`No one is in ${w.your} team yet`}
              rows={team.recentJoins.map((member) => (
                <MemberLink key={member.userId} member={member}>
                  <UserAvatar user={member} className="h-9 w-9 text-[12px]" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13.5px] font-semibold text-[#1e1a3a]">{fullName(member)}</span>
                    <span className="flex flex-wrap items-center gap-x-1.5 text-[12px] text-slate-500">
                      <RoleDot role={member.role} /> {member.role.name} · Level {member.level} · {formatDate(member.joinedAt)}
                    </span>
                  </span>
                </MemberLink>
              ))}
            />
          </Panel>
        </div>

        <Panel title="Latest bonuses" action={panelLink("All bonuses")}>
          <ListRows
            emptyText={`No bonuses yet. ${w.earn} when people in ${w.your} team buy.`}
            rows={earnings.recent.map((bonus) => (
              <li key={bonus._id} className="flex items-center gap-3 py-2.5">
                <span aria-hidden="true" className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#fff5fa] text-[#d6008a] sm:flex">
                  <IndianRupee size={16} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13.5px] font-semibold text-[#1e1a3a]">
                    {bonus.productName} × {bonus.quantity}
                  </span>
                  <span className="block truncate text-[12px] text-slate-500">
                    {bonus.ownOrder ? `${w.Your} own order` : bonus.buyerFirstName ? `Bought by ${bonus.buyerFirstName}` : "Team purchase"} · {formatDate(bonus.createdAt)}
                    {bonus.compressedPaise > 0 && ` · incl. ${formatPaise(bonus.compressedPaise)} passed up`}
                  </span>
                </span>
                <span className="flex flex-col items-end gap-1">
                  <span className="text-[14px] font-extrabold tabular-nums text-[#1e1a3a]">{formatPaise(bonus.amountPaise)}</span>
                  <BonusStatus status={bonus.status} />
                </span>
              </li>
            ))}
          />
        </Panel>
      </div>
    </div>
  );
};

export default MemberDashboardView;
