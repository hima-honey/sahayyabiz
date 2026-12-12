import React from 'react';

export default function StatCard({ icon: Icon, label, value, hint, accent = 'forest' }) {
  const iconBg =
    accent === 'orange'
      ? 'bg-terracotta-100 text-terracotta-700'
      : 'bg-forest-100 text-forest-900';

  return (
    <div className="card-surface p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-forest-950/55">{label}</p>
          <p className="mt-2 font-display text-2xl font-bold text-forest-950 sm:text-3xl">{value}</p>
          {hint && <p className="mt-1 text-xs text-forest-950/65">{hint}</p>}
        </div>
        {Icon && (
          <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${iconBg}`}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </div>
  );
}
