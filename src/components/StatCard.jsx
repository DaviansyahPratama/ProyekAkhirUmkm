export function StatCard({ title, value, hint, trend }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
        {title}
      </p>
      <p className="mt-1 text-2xl font-semibold tabular-nums text-slate-900">
        {value}
      </p>
      {(hint || trend) && (
        <p className="mt-2 text-xs text-slate-600">
          {trend && (
            <span
              className={
                trend === "up"
                  ? "text-emerald-600"
                  : trend === "down"
                    ? "text-rose-600"
                    : ""
              }
            >
              {trend === "up" ? "↑ " : trend === "down" ? "↓ " : ""}
            </span>
          )}
          {hint}
        </p>
      )}
    </div>
  );
}
