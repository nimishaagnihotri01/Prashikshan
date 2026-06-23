// EmptyState is used when lists have no records yet.
function EmptyState({ title = "No records found", message }) {
  return (
    <div className="rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center">
      <h2 className="text-lg font-semibold text-secondary">{title}</h2>
      {message && <p className="mt-2 text-sm text-slate-600">{message}</p>}
    </div>
  );
}

export default EmptyState;
