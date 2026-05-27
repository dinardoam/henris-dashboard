"use client";

import { useState } from "react";
import { Calendar } from "lucide-react";

export interface DateRange {
  from: string;
  to: string;
}

export function getDefaultDateRange(): DateRange {
  const today = new Date();
  const sevenDaysAgo = new Date(today);
  sevenDaysAgo.setDate(today.getDate() - 6);
  return {
    from: sevenDaysAgo.toISOString().slice(0, 10),
    to: today.toISOString().slice(0, 10),
  };
}

const PRESETS = [
  { label: "Today", days: 0 },
  { label: "7 days", days: 6 },
  { label: "14 days", days: 13 },
  { label: "30 days", days: 29 },
  { label: "MTD", days: -1 },
];

function getMTD(): DateRange {
  const today = new Date();
  const firstOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  return {
    from: firstOfMonth.toISOString().slice(0, 10),
    to: today.toISOString().slice(0, 10),
  };
}

export default function DateRangePicker({
  value,
  onChange,
}: {
  value: DateRange;
  onChange: (range: DateRange) => void;
}) {
  const [open, setOpen] = useState(false);

  const applyPreset = (days: number) => {
    if (days === -1) {
      onChange(getMTD());
    } else {
      const today = new Date();
      const from = new Date(today);
      from.setDate(today.getDate() - days);
      onChange({
        from: from.toISOString().slice(0, 10),
        to: today.toISOString().slice(0, 10),
      });
    }
    setOpen(false);
  };

  return (
    <div className="relative inline-block">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 bg-white border border-henris-border rounded-lg px-4 py-2 text-sm text-henris-text-secondary hover:border-henris-green transition-colors shadow-sm"
      >
        <Calendar className="w-4 h-4 text-henris-green" />
        <span>
          {value.from === value.to
            ? value.from
            : `${value.from} → ${value.to}`}
        </span>
      </button>

      {open && (
        <div className="absolute top-full left-0 mt-2 z-50 bg-white border border-henris-border rounded-xl p-4 shadow-xl min-w-[280px]">
          <p className="text-xs text-henris-text-muted font-medium mb-3 uppercase tracking-wide">Quick Select</p>
          <div className="flex flex-wrap gap-2 mb-4">
            {PRESETS.map((p) => (
              <button
                key={p.label}
                onClick={() => applyPreset(p.days)}
                className="px-3 py-1.5 text-xs font-medium rounded-lg bg-henris-bg border border-henris-border text-henris-text-secondary hover:border-henris-green hover:text-henris-green transition-colors"
              >
                {p.label}
              </button>
            ))}
          </div>
          <div className="space-y-2">
            <div>
              <label className="text-xs text-henris-text-muted mb-1 block">From</label>
              <input
                type="date"
                value={value.from}
                onChange={(e) => onChange({ ...value, from: e.target.value })}
                className="w-full bg-henris-bg border border-henris-border rounded-lg px-3 py-2 text-sm text-henris-text focus:outline-none focus:ring-1 focus:ring-henris-green"
              />
            </div>
            <div>
              <label className="text-xs text-henris-text-muted mb-1 block">To</label>
              <input
                type="date"
                value={value.to}
                onChange={(e) => onChange({ ...value, to: e.target.value })}
                className="w-full bg-henris-bg border border-henris-border rounded-lg px-3 py-2 text-sm text-henris-text focus:outline-none focus:ring-1 focus:ring-henris-green"
              />
            </div>
          </div>
          <button
            onClick={() => setOpen(false)}
            className="mt-3 w-full bg-henris-green hover:bg-henris-green-light text-white text-sm font-medium py-2 rounded-lg transition-colors"
          >
            Apply
          </button>
        </div>
      )}
    </div>
  );
}
