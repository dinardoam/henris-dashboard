"use client";

import { useState, useEffect, useCallback } from "react";
import { UtensilsCrossed, TrendingUp, TrendingDown, DollarSign, ShoppingBag, BarChart3, RefreshCw } from "lucide-react";
import LocationSalesTable, { LocationData } from "@/components/LocationSalesTable";
import SalesTrendChart, { DayData } from "@/components/SalesTrendChart";
import CateringPanel, { CateringLocation } from "@/components/CateringPanel";
import DateRangePicker, { DateRange, getDefaultDateRange } from "@/components/DateRangePicker";

function formatCurrency(n: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);
}

function formatPercent(a: number, b: number): { value: string; up: boolean } {
  if (b === 0) return { value: "0.0", up: true };
  const pct = ((a - b) / b) * 100;
  return { value: Math.abs(pct).toFixed(1), up: pct >= 0 };
}

interface SalesData {
  locations: LocationData[];
  total: { revenue: number; orders: number };
  days: DayData[];
}

interface CateringData {
  locations: CateringLocation[];
  total: number;
  source: string;
  note?: string;
}

export default function Dashboard() {
  const [dateRange, setDateRange] = useState<DateRange>(getDefaultDateRange());
  const [salesData, setSalesData] = useState<SalesData | null>(null);
  const [cateringData, setCateringData] = useState<CateringData | null>(null);
  const [salesLoading, setSalesLoading] = useState(true);
  const [cateringLoading, setCateringLoading] = useState(true);
  const [salesError, setSalesError] = useState<string | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchSales = useCallback(async () => {
    setSalesLoading(true);
    setSalesError(null);
    try {
      const r = await fetch(
        `/.netlify/functions/henris-sales?startDate=${dateRange.from}&endDate=${dateRange.to}`
      );
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const data = await r.json();
      setSalesData(data);
      setLastUpdated(new Date());
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e);
      setSalesError(`Failed to load sales data: ${msg}`);
    } finally {
      setSalesLoading(false);
    }
  }, [dateRange.from, dateRange.to]);

  const fetchCatering = useCallback(async () => {
    setCateringLoading(true);
    try {
      const r = await fetch(
        `/.netlify/functions/henris-catering?startDate=${dateRange.from}&endDate=${dateRange.to}`
      );
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const data = await r.json();
      setCateringData(data);
    } catch {
      setCateringData({ locations: [], total: 0, source: "error", note: "Connection failed" });
    } finally {
      setCateringLoading(false);
    }
  }, [dateRange.from, dateRange.to]);

  useEffect(() => {
    fetchSales();
    fetchCatering();
  }, [fetchSales, fetchCatering]);

  const total = salesData?.total;
  const locations = salesData?.locations || [];
  const days = salesData?.days || [];

  // Compare first half vs second half for trend arrow
  const halfLen = days.length > 1 ? Math.floor(days.length / 2) : 0;
  const firstHalf = days.slice(0, halfLen).reduce((s, d) => s + d.total, 0);
  const secondHalf = days.slice(halfLen).reduce((s, d) => s + d.total, 0);
  const trend = firstHalf > 0 ? formatPercent(secondHalf, firstHalf) : null;

  const topLocation = [...locations].sort((a, b) => b.revenue - a.revenue)[0];

  return (
    <div className="min-h-screen bg-henris-bg text-henris-text">
      {/* Header */}
      <header className="border-b border-henris-border bg-white sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-henris-green rounded-lg flex items-center justify-center flex-shrink-0">
                <UtensilsCrossed className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-base font-bold text-henris-green leading-tight">Henri&apos;s Bakery</h1>
                <p className="text-xs text-henris-text-muted leading-tight">Sales Dashboard · All Locations</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => { fetchSales(); fetchCatering(); }}
                className="p-1.5 rounded-lg text-henris-text-muted hover:text-henris-green hover:bg-henris-green-bg transition-colors"
                title="Refresh data"
              >
                <RefreshCw className={`w-4 h-4 ${salesLoading ? "animate-spin" : ""}`} />
              </button>
              {lastUpdated && (
                <span className="hidden sm:block text-xs text-henris-text-muted">
                  Updated {lastUpdated.toLocaleTimeString()}
                </span>
              )}
              <span className="hidden sm:inline-flex items-center gap-1.5 bg-green-500/10 text-green-700 border border-green-200 rounded-full px-3 py-1 text-xs">
                <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                Live
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* KPI Strip */}
      <div className="border-b border-henris-border bg-henris-bg-deep">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <KpiCard
              label="Total Revenue"
              value={total ? formatCurrency(total.revenue) : "—"}
              sub={
                trend ? (
                  <span className={`flex items-center gap-1 text-xs font-medium ${trend.up ? "text-green-700" : "text-red-600"}`}>
                    {trend.up ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                    {trend.value}% period trend
                  </span>
                ) : (
                  <span className="text-xs text-henris-text-muted">Loading...</span>
                )
              }
              icon={<DollarSign className="w-4 h-4" />}
              accent="green"
              loading={salesLoading}
            />
            <KpiCard
              label="Total Orders"
              value={total ? total.orders.toLocaleString() : "—"}
              sub={<span className="text-xs text-henris-text-muted">{locations.length} locations</span>}
              icon={<ShoppingBag className="w-4 h-4" />}
              accent="red"
              loading={salesLoading}
            />
            <KpiCard
              label="Avg Ticket"
              value={total && total.orders > 0
                ? `$${(total.revenue / total.orders).toFixed(2)}`
                : "—"}
              sub={<span className="text-xs text-henris-text-muted">across all locations</span>}
              icon={<BarChart3 className="w-4 h-4" />}
              accent="green"
              loading={salesLoading}
            />
            <KpiCard
              label="Top Location"
              value={topLocation?.name || "—"}
              sub={
                topLocation
                  ? <span className="text-xs text-henris-text-muted">{formatCurrency(topLocation.revenue)}</span>
                  : <span className="text-xs text-henris-text-muted">No data</span>
              }
              icon={<TrendingUp className="w-4 h-4" />}
              accent="gold"
              loading={salesLoading}
            />
          </div>
        </div>
      </div>

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Date Range Picker */}
        <div className="flex items-center justify-between">
          <h2 className="text-sm text-henris-text-secondary font-medium">Date Range</h2>
          <DateRangePicker value={dateRange} onChange={setDateRange} />
        </div>

        {/* Location Sales Table */}
        <LocationSalesTable
          locations={locations}
          loading={salesLoading}
          error={salesError}
          onSelectLocation={setSelectedLocation}
          selectedLocation={selectedLocation}
        />

        {/* Trend Chart */}
        <SalesTrendChart
          days={days}
          selectedLocation={selectedLocation}
          loading={salesLoading}
        />

        {/* Catering Panel */}
        <CateringPanel
          locations={cateringData?.locations || []}
          total={cateringData?.total || 0}
          source={cateringData?.source || "loading"}
          note={cateringData?.note}
          loading={cateringLoading}
        />
      </main>

      {/* Footer */}
      <footer className="border-t border-henris-border mt-8 py-4 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-center text-xs text-henris-text-muted">
            Henri&apos;s Bakery Sales Dashboard · Built by Max · Data sourced from Clover POS &amp; Monkey Media
          </p>
        </div>
      </footer>
    </div>
  );
}

function KpiCard({
  label,
  value,
  sub,
  icon,
  accent,
  loading,
}: {
  label: string;
  value: string;
  sub: React.ReactNode;
  icon: React.ReactNode;
  accent: "green" | "red" | "gold";
  loading?: boolean;
}) {
  const accentStyles = {
    green: "bg-henris-green-bg text-henris-green",
    red: "bg-henris-red-bg text-henris-red",
    gold: "bg-henris-gold-bg text-henris-gold",
  };

  return (
    <div className="bg-white rounded-xl border border-henris-border p-4 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-henris-text-muted mb-1">{label}</p>
          <p className={`text-xl font-bold text-henris-text ${loading ? "animate-pulse text-henris-muted" : ""}`}>
            {value}
          </p>
          <div className="mt-1">{sub}</div>
        </div>
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 ${accentStyles[accent]}`}>
          {icon}
        </div>
      </div>
    </div>
  );
}
