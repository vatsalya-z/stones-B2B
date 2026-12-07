import { getAdminContext } from "@/features/admin/guard";
import { getAdminAnalytics, getAdminFunnel } from "@/features/admin/queries";
import {
  SvgLineAreaChart,
  SvgBarChart,
  SvgDonutChart,
} from "@/components/admin/simple-charts";

export const dynamic = "force-dynamic";

interface ReportsPageProps {
  searchParams: Promise<{
    days?: string;
  }>;
}

export default async function AdminReportsPage({ searchParams }: ReportsPageProps) {
  const ctx = await getAdminContext();
  const params = await searchParams;
  const days = Number(params.days) || 30;

  const [data, funnel] = await Promise.all([getAdminAnalytics(days, ctx), getAdminFunnel(days, ctx)]);
  const funnelMax = Math.max(1, ...funnel.map((f) => f.value));

  // Format point dates for charts
  const formatPoints = (points: { bucket_date: string; bucket_total: number }[]) =>
    points.map((p) => ({
      label: new Date(p.bucket_date).toLocaleDateString("en-IN", {
        month: "short",
        day: "numeric",
      }),
      value: Number(p.bucket_total),
    }));

  const userChartData = formatPoints(data.userSeries);
  const sellerChartData = formatPoints(data.sellerSeries);
  const productChartData = formatPoints(data.productSeries);
  const enquiryChartData = formatPoints(data.enquirySeries);

  const categoryBarData = data.categoryPerf.map((c) => ({
    label: c.category_name,
    value: Number(c.total_products),
  }));

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-stone-900">Analytics</h1>
          <p className="mt-1 text-xs text-stone-500">
            Real-time PostgreSQL aggregated metrics, time series trends, and category performance.
          </p>
        </div>

        {/* Days Range Selector */}
        <div className="flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white p-1 text-xs">
          {[7, 14, 30, 90].map((d) => (
            <a
              key={d}
              href={`/admin/reports?days=${d}`}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                days === d
                  ? "bg-amber-600 text-black font-semibold"
                  : "text-stone-500 hover:text-stone-900"
              }`}
            >
              {d} Days
            </a>
          ))}
        </div>
      </div>

      {/* Funnel: first contact to delivered order */}
      <section className="surface-card p-5 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="type-h3">From enquiry to order</h2>
          <p className="text-sm text-stone-500">Last {days} days</p>
        </div>
        <ol className="mt-5 space-y-3">
          {funnel.map((step, i) => {
            const prev = i > 0 ? funnel[i - 1]!.value : null;
            const rate = prev && prev > 0 ? Math.round((step.value / prev) * 100) : null;
            return (
              <li key={step.key} className="grid grid-cols-[minmax(0,11rem)_1fr_auto] items-center gap-3 text-sm sm:grid-cols-[minmax(0,14rem)_1fr_auto]">
                <span className="truncate text-stone-700">{step.label}</span>
                <span className="h-3 overflow-hidden rounded-full bg-stone-100">
                  <span
                    className="block h-full rounded-full bg-brand-600"
                    style={{ width: `${Math.max(step.value > 0 ? 3 : 0, (step.value / funnelMax) * 100)}%` }}
                  />
                </span>
                <span className="w-24 text-right">
                  <span className="font-semibold text-stone-900">{step.value.toLocaleString("en-IN")}</span>
                  {rate !== null && i > 1 ? <span className="ml-1.5 text-xs text-stone-500">{rate}%</span> : null}
                </span>
              </li>
            );
          })}
        </ol>
        <p className="mt-4 text-xs text-stone-500">
          Percentages compare each step with the one above it. Chat and contact leads are counted separately from enquiries.
        </p>
      </section>

      {/* Time Series Trends Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <SvgLineAreaChart
          title="User Registration Trend"
          subtitle={`Daily user accounts created in the last ${days} days`}
          data={userChartData}
          accent="blue"
        />

        <SvgLineAreaChart
          title="Supplier Onboarding Trend"
          subtitle={`New natural stone suppliers registered in the last ${days} days`}
          data={sellerChartData}
          accent="amber"
        />

        <SvgLineAreaChart
          title="Catalogue Product Additions"
          subtitle={`New stone products uploaded for review over ${days} days`}
          data={productChartData}
          accent="emerald"
        />

        <SvgLineAreaChart
          title="Enquiries and requirements"
          subtitle={`Commercial stone requirements submitted in the last ${days} days`}
          data={enquiryChartData}
          accent="purple"
        />
      </div>

      {/* Status Distributions Grid */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <SvgDonutChart
          title="Suppliers by verification status"
          subtitle="All onboarded suppliers"
          data={data.sellerDist.map((d) => ({ label: d.label, total: Number(d.total) }))}
          totalLabel="Suppliers"
        />

        <SvgDonutChart
          title="Products by review status"
          subtitle="All catalogue items"
          data={data.productDist.map((d) => ({ label: d.label, total: Number(d.total) }))}
          totalLabel="Products"
        />

        <SvgDonutChart
          title="Enquiries by status"
          subtitle="Requirements and direct enquiries"
          data={data.enquiryDist.map((d) => ({ label: d.label, total: Number(d.total) }))}
          totalLabel="Enquiries"
        />
      </div>

      {/* Category Performance Bar Chart */}
      <div>
        <SvgBarChart
          title="Products by category"
          subtitle="Number of listings in each category"
          data={categoryBarData}
          barColor="fill-amber-500"
        />
      </div>
    </div>
  );
}

