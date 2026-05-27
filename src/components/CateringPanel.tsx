"use client";

import { Utensils, AlertTriangle, RefreshCw } from "lucide-react";

export interface CateringLocation {
  id: string;
  name: string;
  revenue: number;
  orders: number;
  avgOrder: number;
}

interface Props {
  locations: CateringLocation[];
  total: number;
  source: string;
  note?: string;
  loading: boolean;
}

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
  }).format(n);
}

export default function CateringPanel({ locations, total, source, note, loading }: Props) {
  const isUnavailable = source === "unavailable" || source === "error";
  const isSchemaDiscovery = source === "schema_discovery";

  return (
    <div className="bg-white border border-henris-border rounded-xl overflow-hidden shadow-sm">
      <div className="px-6 py-4 border-b border-henris-border flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Utensils className="w-4 h-4 text-henris-green" />
          <h2 className="text-base font-semibold text-henris-text">Catering (Monkey Media)</h2>
        </div>
        <div className="flex items-center gap-3">
          {loading && (
            <RefreshCw className="w-3.5 h-3.5 text-henris-text-muted animate-spin" />
          )}
          {!isUnavailable && source === "monkey_media" && (
            <span className="text-xs text-green-700 bg-green-50 border border-green-200 px-2 py-0.5 rounded-full">Live</span>
          )}
          {isUnavailable && (
            <span className="text-xs text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">Unavailable</span>
          )}
        </div>
      </div>

      {isUnavailable ? (
        <div className="px-6 py-6 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-henris-text font-medium text-sm mb-1">Monkey Media connection unavailable</p>
            <p className="text-henris-text-muted text-xs leading-relaxed">
              {note || "The Azure SQL connection to Monkey Media could not be established from this serverless environment."}
            </p>
            <p className="text-henris-text-muted/70 text-xs mt-2">
              To resolve: configure pymssql on a persistent server and proxy via a Netlify background function, or use the host-based Monkey Media connection.
            </p>
          </div>
        </div>
      ) : isSchemaDiscovery ? (
        <div className="px-6 py-6">
          <p className="text-henris-text-secondary text-sm mb-2">Connected to Monkey Media — schema discovery mode</p>
          <p className="text-henris-text-muted text-xs">{note}</p>
        </div>
      ) : locations.length === 0 && !loading ? (
        <div className="px-6 py-6 text-center text-henris-text-muted text-sm">
          No catering orders found for the selected period
        </div>
      ) : (
        <>
          <div className="px-6 py-3 bg-henris-green-bg border-b border-henris-border">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-henris-green">Total Catering Revenue</span>
              <span className="text-lg font-bold text-henris-text">{formatCurrency(total)}</span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-henris-border bg-henris-bg">
                  <th className="text-left px-6 py-3 text-xs font-medium text-henris-text-muted uppercase tracking-wide">Location</th>
                  <th className="text-right px-4 py-3 text-xs font-medium text-henris-text-muted uppercase tracking-wide">Catering Revenue</th>
                  <th className="text-right px-4 py-3 text-xs font-medium text-henris-text-muted uppercase tracking-wide">Orders</th>
                  <th className="text-right px-6 py-3 text-xs font-medium text-henris-text-muted uppercase tracking-wide">Avg Order</th>
                </tr>
              </thead>
              <tbody>
                {loading && locations.length === 0
                  ? Array.from({ length: 4 }).map((_, i) => (
                    <tr key={i} className="border-b border-henris-border/50 animate-pulse">
                      <td className="px-6 py-3"><div className="h-4 bg-henris-border rounded w-28" /></td>
                      <td className="px-4 py-3 text-right"><div className="h-4 bg-henris-border rounded w-20 ml-auto" /></td>
                      <td className="px-4 py-3 text-right"><div className="h-4 bg-henris-border rounded w-10 ml-auto" /></td>
                      <td className="px-6 py-3 text-right"><div className="h-4 bg-henris-border rounded w-16 ml-auto" /></td>
                    </tr>
                  ))
                  : locations.map(loc => (
                    <tr key={loc.id} className="border-b border-henris-border/50 hover:bg-henris-bg transition-colors">
                      <td className="px-6 py-3 font-medium text-henris-text">{loc.name}</td>
                      <td className="px-4 py-3 text-right text-henris-text-secondary">{formatCurrency(loc.revenue)}</td>
                      <td className="px-4 py-3 text-right text-henris-text-secondary">{loc.orders}</td>
                      <td className="px-6 py-3 text-right text-henris-text-secondary">{formatCurrencyExact(loc.avgOrder)}</td>
                    </tr>
                  ))
                }
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
