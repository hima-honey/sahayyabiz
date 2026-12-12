import React from 'react';
import { Info } from 'lucide-react';

export default function SampleBadge({ label = 'Sample Data', className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border border-terracotta-500/30 bg-terracotta-50 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-terracotta-700 ${className}`}
      title="Illustrative sample content for demonstration"
    >
      <Info className="h-3 w-3 shrink-0" />
      {label}
    </span>
  );
}
