"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

export interface DayData {
  date: string;
  locations: Record<string, number>;
  total: number;
}

const LOCATION_COLORS: Record<string, string> = {
  "food-truck": "#F59E0B",
  "sandy-springs": "#D4720B",
  "brookhaven": "#10B981",
  "buckhead": "#3B82F6",
  "peachtree-corners": "#8B5CF6",
  "piedmont-park": "#EC4899",
  "westside": "#06B6D4",
  "clayton": "#84CC16",
};

const LOCATION_NAMES: Record<string, string> = {
  "food-truck": "Food Truck",
  "sandy-springs": "Sandy Springs",
  "brookhaven": "Brookhaven",
  "buckhead": "Buckhead",
  "peachtree-corners": "Peachtree Corners",
  "piedmont-park": "Piedmont Park",
  "westside": "Westside",
  "clayton": "Clayton",
};

interface Props {
  days: DayData[];
  selectedLocation: string | null;
  loading: boolean;
}

function formatCurrency(n: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);
}

function formatDate(d: string) {
  const [, month, day] = d.split("-");
  return `${parseInt(month)}/${parseInt(day)}`;
}

export default function SalesTrendChart({ days, selectedLocation, loading }: Props) {
  const allLocationIds = Array.from(
    new Set(days.flatMap(d => Object.keys(d.locations)))
  );

  const chartData = days.map(d => ({
    date: formatDate(d.date),
    total: d.total,
    ...Object.fromEntries(
      allLocationIds.map(id => [id, d.locations[id] || 0])
    ),
  }));

  const displayIds = selectedLocation ? [selectedLocation] : allLocationIds;

  if (loading && days.length === 0) {
    return (
      <div className="bg-henris-card border border-henris-border rounded-xl p-6">
        <div className="h-5 w-40 bg-henris-muted/30 rounded mb-4 animate-pulse" />
        <div className="h-56 bg-henris-muted/10 rounded animate-pulse" />
      </div>
    );
  }

  if (days.length === 0) {
    return (
      <div className="bg-henris-card border border-henris-border rounded-xl p-6 text-center text-henris-cream/50">
        No sales data for the selected period
      </div>
    );
  }

  return (
    <div className="bg-henris-card border border-henris-border rounded-xl overflow-hidden">
      <div className="px-6 py-4 border-b border-henris-border flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-white">Daily Revenue Trend</h2>
          <p className="text-xs text-henris-cream/50 mt-0.5">
            {selectedLocation
              ? `Showing: ${LOCATION_NAMES[selectedLocation] || selectedLocation}`
              : "All locations"}
          </p>
        </div>
        {selectedLocation && (
          <span className="text-xs text-henris-accent bg-henris-accent/10 px-2 py-1 rounded-lg">
            Filtered view
          </span>
        )}
      </div>

      <div className="px-4 py-4">
        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={chartData} margin={{ top: 4, right: 16, bottom: 4, left: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#3d2e1a" />
            <XAxis
              dataKey="date"
              tick={{ fill: "#C4A882", fontSize: 11 }}
              axisLine={{ stroke: "#3d2e1a" }}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: "#C4A882", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
              width={48}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "#2a1f12",
                border: "1px solid #3d2e1a",
                borderRadius: "8px",
                color: "#EDD8C0",
              }}
              formatter={(value: number, name: string) => [
                formatCurrency(value),
                name === "total" ? "Total" : (LOCATION_NAMES[name] || name),
              ]}
            />
            <Legend
              formatter={(value) =>
                value === "total" ? "Total" : (LOCATION_NAMES[value] || value)
              }
              wrapperStyle={{ fontSize: "11px", paddingTop: "8px", color: "#C4A882" }}
            />

            {selectedLocation ? (
              <Line
                key={selectedLocation}
                type="monotone"
                dataKey={selectedLocation}
                stroke={LOCATION_COLORS[selectedLocation] || "#D4720B"}
                strokeWidth={2.5}
                dot={{ r: 3, fill: LOCATION_COLORS[selectedLocation] || "#D4720B" }}
                activeDot={{ r: 5 }}
              />
            ) : (
              <>
                {allLocationIds.map((id) => (
                  <Line
                    key={id}
                    type="monotone"
                    dataKey={id}
                    stroke={LOCATION_COLORS[id] || "#D4720B"}
                    strokeWidth={1.5}
                    dot={false}
                    activeDot={{ r: 4 }}
                  />
                ))}
                <Line
                  type="monotone"
                  dataKey="total"
                  stroke="#ffffff"
                  strokeWidth={2}
                  strokeDasharray="4 2"
                  dot={false}
                  activeDot={{ r: 4 }}
                />
              </>
            )}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
