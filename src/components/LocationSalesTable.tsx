"use client";

import { useState } from "react";
import { TrendingUp, TrendingDown, ChevronUp, ChevronDown, AlertCircle } from "lucide-react";

export interface LocationData {
  id: string;
  name: string;
  revenue: number;
  orders: number;
  avgTicket: number;
  error?: string;
}

interface Props {
  locations: LocationData[];
  loading: boolean;
  error?: string | null;
  onSelectLocation: (id: string | null) => void;
  selectedLocation: string | null;
}

type SortKey = "name" | "revenue" | "orders" | "avgTicket";

function formatCurrency(n: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);
}

function formatCurrencyExact(n: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n);
}

export default function LocationSalesTable({
  locations,
  loading,
  error,
  onSelectLocation,
  selectedLocation,
}: Props) {
  const [sortKey, setSortKey] = useState<SortKey>("revenue");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir(d => d === "asc" ? "desc" : "asc");
    } else {
      setSortKey(key);
      setSortDir("desc");
    }
  };

  const sorted = [...locations].sort((a, b) => {
    const mul = sortDir === "asc" ? 1 : -1;
    if (sortKey === "name") return mul * a.name.localeCompare(b.name);
    return mul * (a[sortKey] - b[sortKey]);
  });

  const total = {
    revenue: locations.reduce((s, l) => s + l.revenue, 0),
    orders: locations.reduce((s, l) => s + l.orders, 0),
    avgTicket: 0,
  };
  total.avgTicket = total.orders > 0 ? total.revenue / total.orders : 0;

  // Simple color coding: above median = green, below = red
  const revenues = locations.map(l => l.revenue).filter(r => r > 0);
  const median = revenues.length > 0
    ? revenues.sort((a, b) => a - b)[Math.floor(revenues.length / 2)]
    : 0;

  const SortIcon = ({ k }: { k: SortKey }) => {
    if (sortKey !== k) return <ChevronUp className="w-3 h-3 opacity-20" />;
    return sortDir === "asc"
      ? <ChevronUp className="w-3 h-3 text-henris-green" />
      : <ChevronDown className="w-3 h-3 text-henris-green" />;
  };

  if (error) {
    return (
      <div className="bg-white border border-henris-border rounded-xl p-6 text-center shadow-sm">
        <AlertCircle className="w-8 h-8 text-henris-red mx-auto mb-2" />
        <p className="text-henris-red text-sm">{error}</p>
      </div>
    );
  }

  return (
    <div className="bg-white border border-henris-border rounded-xl overflow-hidden shadow-sm">
      <div className="px-6 py-4 border-b border-henris-border flex items-center justify-between">
        <h2 className="text-base font-semibold text-henris-text">Location Sales</h2>
        {loading && (
          <span className="text-xs text-henris-text-muted animate-pulse">Loading live data...</span>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-henris-border bg-henris-bg">
              <th
                className="text-left px-6 py-3 text-xs font-medium text-henris-text-muted uppercase tracking-wide cursor-pointer hover:text-henris-text transition-colors"
                onClick={() => handleSort("name")}
              >
                <span className="flex items-center gap-1">Location <SortIcon k="name" /></span>
              </th>
              <th
                className="text-right px-4 py-3 text-xs font-medium text-henris-text-muted uppercase tracking-wide cursor-pointer hover:text-henris-text transition-colors"
                onClick={() => handleSort("revenue")}
              >
                <span className="flex items-center justify-end gap-1">Revenue <SortIcon k="revenue" /></span>
              </th>
              <th
                className="text-right px-4 py-3 text-xs font-medium text-henris-text-muted uppercase tracking-wide cursor-pointer hover:text-henris-text transition-colors"
                onClick={() => handleSort("orders")}
              >
                <span className="flex items-center justify-end gap-1">Orders <SortIcon k="orders" /></span>
              </th>
              <th
                className="text-right px-6 py-3 text-xs font-medium text-henris-text-muted uppercase tracking-wide cursor-pointer hover:text-henris-text transition-colors"
                onClick={() => handleSort("avgTicket")}
              >
                <span className="flex items-center justify-end gap-1">Avg Ticket <SortIcon k="avgTicket" /></span>
              </th>
              <th className="text-right px-6 py-3 text-xs font-medium text-henris-text-muted uppercase tracking-wide">
                vs Median
              </th>
            </tr>
          </thead>
          <tbody>
            {/* All Locations row */}
            <tr className="border-b border-henris-border bg-henris-green-bg">
              <td className="px-6 py-3 font-semibold text-henris-green">All Locations</td>
              <td className="px-4 py-3 text-right font-bold text-henris-text">{formatCurrency(total.revenue)}</td>
              <td className="px-4 py-3 text-right font-semibold text-henris-text-secondary">{total.orders.toLocaleString()}</td>
              <td className="px-6 py-3 text-right text-henris-text-secondary">{formatCurrencyExact(total.avgTicket)}</td>
              <td className="px-6 py-3 text-right text-henris-text-muted">—</td>
            </tr>

            {loading && locations.length === 0
              ? Array.from({ length: 8 }).map((_, i) => (
                <tr key={i} className="border-b border-henris-border/50 animate-pulse">
                  <td className="px-6 py-3"><div className="h-4 bg-henris-border rounded w-32" /></td>
                  <td className="px-4 py-3 text-right"><div className="h-4 bg-henris-border rounded w-20 ml-auto" /></td>
                  <td className="px-4 py-3 text-right"><div className="h-4 bg-henris-border rounded w-12 ml-auto" /></td>
                  <td className="px-6 py-3 text-right"><div className="h-4 bg-henris-border rounded w-16 ml-auto" /></td>
                  <td className="px-6 py-3" />
                </tr>
              ))
              : sorted.map((loc) => {
                const isSelected = selectedLocation === loc.id;
                const aboveMedian = loc.revenue > median && loc.revenue > 0;
                const hasData = loc.revenue > 0;
                const pctVsMedian = median > 0 ? ((loc.revenue - median) / median * 100) : 0;

                return (
                  <tr
                    key={loc.id}
                    onClick={() => onSelectLocation(isSelected ? null : loc.id)}
                    className={`border-b border-henris-border/50 cursor-pointer transition-colors ${
                      isSelected
                        ? "bg-henris-green-bg"
                        : "hover:bg-henris-bg"
                    }`}
                  >
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-2">
                        <div
                          className={`w-2 h-2 rounded-full flex-shrink-0 ${
                            !hasData ? "bg-henris-muted" : aboveMedian ? "bg-green-500" : "bg-henris-red"
                          }`}
                        />
                        <span className={`font-medium ${isSelected ? "text-henris-green" : "text-henris-text"}`}>
                          {loc.name}
                        </span>
                        {loc.error && (
                          <span className="text-xs text-henris-red/70">(unavailable)</span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-henris-text">
                      {hasData ? formatCurrency(loc.revenue) : <span className="text-henris-muted">—</span>}
                    </td>
                    <td className="px-4 py-3 text-right text-henris-text-secondary">
                      {hasData ? loc.orders.toLocaleString() : <span className="text-henris-muted">—</span>}
                    </td>
                    <td className="px-6 py-3 text-right text-henris-text-secondary">
                      {hasData ? formatCurrencyExact(loc.avgTicket) : <span className="text-henris-muted">—</span>}
                    </td>
                    <td className="px-6 py-3 text-right">
                      {hasData ? (
                        <span className={`flex items-center justify-end gap-1 text-xs font-medium ${
                          aboveMedian ? "text-green-700" : "text-henris-red"
                        }`}>
                          {aboveMedian ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                          {Math.abs(pctVsMedian).toFixed(1)}%
                        </span>
                      ) : (
                        <span className="text-henris-muted text-xs">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
          </tbody>
        </table>
      </div>

      {sorted.length > 0 && (
        <div className="px-6 py-2 text-xs text-henris-text-muted border-t border-henris-border/50">
          Click a row to highlight it in the trend chart below
        </div>
      )}
    </div>
  );
}
