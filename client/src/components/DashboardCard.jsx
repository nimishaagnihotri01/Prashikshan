// DashboardCard is a reusable statistic card for role-based dashboards.
function DashboardCard({ title, value, helper }) {
  return (
    <article className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <p className="text-sm font-medium text-slate-500">{title}</p>
      <p className="mt-3 text-3xl font-bold text-secondary">{value}</p>
      {helper && <p className="mt-2 text-sm text-slate-500">{helper}</p>}
    </article>
  );
}

export default DashboardCard;
