import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Link } from "react-router-dom";
import { ArrowRight, Minus, TrendingDown, TrendingUp } from "lucide-react";
import { ADMIN_CARD } from "../Orders/adminOrderStyles";
import ChartTooltip from "../Charts/ChartTooltip";
import { CHART_COLORS, bucketTitle, formatChange, swatchClass } from "../../../utils/report";

// Building blocks for Admin › Insights. Colours carry identity only; every value is also printed as text.

const AXIS_TICK = { fill: CHART_COLORS.axis, fontSize: 12 };

// A titled block of the page
export const Section = ({ id, icon: Icon, title, description, action, children }) => (
  <section aria-labelledby={id} className="space-y-4">
    <div className="flex flex-wrap items-end justify-between gap-2">
      <div className="flex items-center gap-2.5">
        {Icon && (
          <span aria-hidden="true" className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white">
            <Icon size={16} />
          </span>
        )}
        <div>
          <h2 id={id} className="text-[17px] font-bold tracking-tight text-slate-800">
            {title}
          </h2>
          {description && <p className="text-[12.5px] text-slate-500">{description}</p>}
        </div>
      </div>
      {action}
    </div>
    {children}
  </section>
);

export const SectionLink = ({ to, children }) => (
  <Link to={to} className="inline-flex items-center gap-1 text-[13px] font-bold text-indigo-600 hover:text-indigo-700">
    {children} <ArrowRight size={14} aria-hidden="true" />
  </Link>
);

/**
 * Change against the previous period. points: the value is a rate, so the change is in percentage points.
 * upIsBad: a rise is bad news (cancellations, returns) and shows red.
 */
export const ChangePill = ({ change, points = false, upIsBad = false, previousLabel }) => {
  if (change === null || change === undefined) {
    return <span className="rounded-full bg-slate-50 px-2 py-0.5 text-[11px] font-bold text-slate-400" title="Nothing to compare with in the previous period">—</span>;
  }
  const flat = Math.abs(change) < 0.05;
  const good = flat ? null : (change > 0) !== upIsBad;
  const Icon = flat ? Minus : change > 0 ? TrendingUp : TrendingDown;
  const text = points ? `${change > 0 ? "+" : change < 0 ? "−" : ""}${Math.abs(Math.round(change * 10) / 10)} pts` : formatChange(change);
  const tone = good === null ? "bg-slate-50 text-slate-500" : good ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-600";
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold ${tone}`} title={previousLabel ? `Compared with ${previousLabel}` : undefined}>
      <Icon size={12} aria-hidden="true" />
      {text}
    </span>
  );
};

// Headline number with its change. value is already formatted text.
export const KpiTile = ({ icon: Icon, tone, label, hint, value, kpi, upIsBad, previousLabel, loading }) => (
  <div className={`${ADMIN_CARD} min-w-0 p-4`}>
    <div className="flex items-center justify-between gap-2">
      <span aria-hidden="true" className={`flex h-9 w-9 items-center justify-center rounded-xl ${tone}`}>
        <Icon size={17} />
      </span>
      {!loading && kpi && <ChangePill change={kpi.change} points={kpi.points} upIsBad={upIsBad} previousLabel={previousLabel} />}
    </div>
    {loading ? (
      <span className="mt-3 block h-7 w-24 animate-pulse rounded bg-slate-100" />
    ) : (
      <p className="mt-3 truncate text-[22px] font-extrabold leading-none tabular-nums text-slate-800">{value}</p>
    )}
    <p className="mt-2 text-[13px] font-semibold text-slate-600">{label}</p>
    {hint && <p className="text-[11.5px] leading-snug text-slate-400">{hint}</p>}
  </div>
);

// Small labelled figure inside a panel
export const Figure = ({ label, value, hint }) => (
  <div className="min-w-0">
    <p className="text-[12px] font-medium text-slate-500">{label}</p>
    <p className="mt-0.5 truncate text-[18px] font-bold tabular-nums text-slate-800">{value}</p>
    {hint && <p className="text-[11.5px] text-slate-400">{hint}</p>}
  </div>
);

// Attention tile: a count that links to where it's handled. warn: worth a look (amber) when value > 0
export const AttentionTile = ({ icon: Icon, label, value, display, to, warn }) => {
  const active = warn && value > 0;
  return (
    <Link
      to={to}
      className={`${ADMIN_CARD} group flex items-center gap-3 px-4 py-3 transition-colors hover:border-indigo-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400`}
    >
      <span aria-hidden="true" className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${active ? "bg-amber-50 text-amber-600" : "bg-slate-50 text-slate-400"}`}>
        <Icon size={17} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[18px] font-extrabold leading-tight tabular-nums text-slate-800">{display ?? value}</span>
        <span className="block text-[12px] font-semibold leading-snug text-slate-500">{label}</span>
      </span>
      <ArrowRight size={15} aria-hidden="true" className="text-slate-300 transition-colors group-hover:text-indigo-500" />
    </Link>
  );
};

/**
 * Part-of-whole as one horizontal bar of segments (2px white gaps, rounded ends), with a legend that prints each
 * value and share. segments: [{ key, label, value, color }]; format: value → text.
 */
export const SegmentBar = ({ segments, format = (value) => value.toLocaleString("en-IN"), emptyText = "Nothing yet" }) => {
  const total = segments.reduce((sum, segment) => sum + segment.value, 0);
  const share = (value) => (total ? Math.round((value / total) * 1000) / 10 : 0);
  return (
    <div>
      {total === 0 ? (
        <div className="flex h-3 items-center rounded-full bg-slate-100" aria-label={emptyText} />
      ) : (
        <div className="flex h-3 gap-[2px] overflow-hidden rounded-full" role="img" aria-label={segments.map((s) => `${s.label} ${share(s.value)}%`).join(", ")}>
          {segments
            .filter((segment) => segment.value > 0)
            .map((segment) => (
              <span
                key={segment.key}
                title={`${segment.label}: ${format(segment.value)} (${share(segment.value)}%)`}
                className={`h-full first:rounded-l-full last:rounded-r-full ${swatchClass(segment.color)}`}
                style={{ width: `${(segment.value / total) * 100}%` }}
              />
            ))}
        </div>
      )}
      <ul className="mt-3 flex flex-col gap-1.5">
        {segments.map((segment) => (
          <li key={segment.key} className="flex items-center justify-between gap-3 text-[12.5px]">
            <span className="flex min-w-0 items-center gap-2 text-slate-600">
              <span aria-hidden="true" className={`h-2.5 w-2.5 shrink-0 rounded-sm ${swatchClass(segment.color)}`} />
              <span>{segment.label}</span>
            </span>
            <span className="whitespace-nowrap tabular-nums text-slate-800">
              <strong>{format(segment.value)}</strong> <span className="text-slate-400">{share(segment.value)}%</span>
            </span>
          </li>
        ))}
      </ul>
      {total === 0 && <p className="mt-2 text-[12px] text-slate-400">{emptyText}</p>}
    </div>
  );
};

/**
 * Ranked list with inline magnitude bars (one hue: this is magnitude, not identity).
 * rows: [{ key, label, sub, value, display, marker }]; marker is an optional node before the label (e.g. a role dot).
 */
export const RankList = ({ rows, emptyText = "Nothing yet" }) => {
  if (!rows.length) return <p className="py-6 text-center text-[13px] text-slate-400">{emptyText}</p>;
  const max = Math.max(...rows.map((row) => row.value), 1);
  return (
    <ol className="flex flex-col gap-3">
      {rows.map((row, index) => (
        <li key={row.key} className="min-w-0">
          <div className="flex items-baseline justify-between gap-3 text-[13px]">
            <span className="flex min-w-0 items-center gap-2">
              <span className="w-4 shrink-0 text-right text-[11.5px] font-bold text-slate-400">{index + 1}</span>
              {row.marker}
              <span className="truncate font-semibold text-slate-800">{row.label}</span>
              {row.sub && <span className="hidden truncate text-[12px] text-slate-400 sm:inline">{row.sub}</span>}
            </span>
            <span className="whitespace-nowrap font-bold tabular-nums text-slate-800">{row.display ?? row.value}</span>
          </div>
          <div className="ml-6 mt-1 h-1.5 rounded-full bg-slate-100">
            <div className="h-full rounded-full bg-[#4f46e5]" style={{ width: `${Math.max((row.value / max) * 100, 2)}%` }} />
          </div>
        </li>
      ))}
    </ol>
  );
};

// Legend for a chart with 2+ series (swatch + name; the text stays slate)
export const ChartLegend = ({ series }) => (
  <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-slate-600">
    {series.map((item) => (
      <li key={item.dataKey} className="flex items-center gap-1.5">
        <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-sm ${swatchClass(item.color)}`} />
        {item.name}
      </li>
    ))}
  </ul>
);

// The numbers behind a timeline chart, collapsed under "Show data" (keyboard / screen reader / exact values)
export const ChartDataTable = ({ data, series, formatValue = (value) => value, keyLabel = "Period", formatKey = bucketTitle }) => (
  <details className="mt-3 text-[12.5px]">
    <summary className="cursor-pointer select-none font-semibold text-slate-500 hover:text-slate-800">Show data</summary>
    <div className="mt-2 max-h-64 overflow-auto rounded-lg border border-slate-100">
      <table className="w-full text-left">
        <thead className="sticky top-0 bg-slate-50 text-slate-600">
          <tr>
            <th className="px-3 py-1.5 font-semibold">{keyLabel}</th>
            {series.map((item) => (
              <th key={item.dataKey} className="px-3 py-1.5 text-right font-semibold">
                {item.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-50">
          {data.map((row) => (
            <tr key={row.key}>
              <td className="whitespace-nowrap px-3 py-1 text-slate-600">{formatKey(row.key)}</td>
              {series.map((item) => (
                <td key={item.dataKey} className="px-3 py-1 text-right tabular-nums text-slate-800">
                  {formatValue(row[item.dataKey], item.dataKey)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </details>
);

// Vertical bars over categories (not time). data: [{ [xKey], [dataKey] }]
export const CategoryBarChart = ({ data, xKey, dataKey, name, color = CHART_COLORS.orders, formatX = (value) => value, title = (label) => label }) => (
  <ResponsiveContainer width="100%" height="100%">
    <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
      <CartesianGrid vertical={false} stroke={CHART_COLORS.grid} strokeDasharray="3 3" />
      <XAxis dataKey={xKey} tickFormatter={formatX} tick={AXIS_TICK} tickLine={false} axisLine={false} interval={0} />
      <YAxis tick={AXIS_TICK} tickLine={false} axisLine={false} width={36} allowDecimals={false} />
      <Tooltip cursor={{ fill: "#f1f5f9" }} content={<ChartTooltip title={title} />} />
      <Bar dataKey={dataKey} name={name} fill={color} radius={[4, 4, 0, 0]} maxBarSize={48} />
    </BarChart>
  </ResponsiveContainer>
);

// Loading / empty placeholder of a fixed height
export const PanelEmpty = ({ icon: Icon, title, hint, loading }) => (
  <div className="flex h-full min-h-[160px] flex-col items-center justify-center text-center">
    {loading ? (
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-slate-200 border-t-indigo-500" aria-label="Loading" />
    ) : (
      <>
        {Icon && <Icon size={28} strokeWidth={1.6} aria-hidden="true" className="mb-2 text-slate-300" />}
        <p className="text-[13px] font-bold text-slate-600">{title}</p>
        {hint && <p className="mt-0.5 text-[12px] text-slate-400">{hint}</p>}
      </>
    )}
  </div>
);
