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
  "food-truck": "#C9971A",
  "sandy-springs": "#2D5A27",
  "brookhaven": "#3D7A35",
  "buckhead": "#3B82F6",
  "peachtree-corners": "#8B5CF6",
  "piedmont-park": "#B83232",
  "westside": "#0891B2",
  "clayton": "#D97706",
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
      <div className="bg-white border border-henris-border rounded-xl p-6 shadow-sm">
        <div className="h-5 w-40 bg-henris-border rounded mb-4 animate-pulse" />
        <div className="h-56 bg-henris-bg rounded animate-pulse" />
      </div>
    );
  }

  if (days.length === 0) {
    return (
      <div className="bg-white border border-henris-border rounded-xl p-6 text-center text-henris-text-muted shadow-sm">
        No sales data for the selected period
      </div>
    );
  }

  return (
    <div className="bg-white border border-henris-border rounded-xl overflow-hidden shadow-sm">
      <div className="px-6 py-4 border-b border-henris-border flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-henris-text">Daily Revenue Trend</h2>
          <p className="text-xs text-henris-text-muted mt-0.5">
            {selectedLocation
              ? `Showing: ${LOCATION_NAMES[selectedLocation] || selectedLocation}`
              : "All locations"}
          </p>
        </div>
        {selectedLocation && (
          <span className="text-xs text-henris-green bg-henris-green-bg px-2 py-1 rounded-lg border border-henris-green/20">
            Filtered view
          </span>
        )}
      </div>

      <div className="px-4 py-4">
        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={chartData} margin={{ top: 4, right: 16, bottom: 4, left: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E8DFD0" />
            <XAxis
              dataKey="date"
              tick={{ fill: "#8A7260", fontSize: 11 }}
              axisLine={{ stroke: "#E8DFD0" }}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: "#8A7260", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
              width={48}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "#FFFFFF",
                border: "1px solid #E8DFD0",
                borderRadius: "8px",
                color: "#1C1008",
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
              wrapperStyle={{ fontSize: "11px", paddingTop: "8px", color: "#5A4830" }}
            />

            {selectedLocation ? (
              <Line
                key={selectedLocation}
                type="monotone"
                dataKey={selectedLocation}
                stroke={LOCATION_COLORS[selectedLocation] || "#2D5A27"}
                strokeWidth={2.5}
                dot={{ r: 3, fill: LOCATION_COLORS[selectedLocation] || "#2D5A27" }}
                activeDot={{ r: 5 }}
              />
            ) : (
              <>
                {allLocationIds.map((id) => (
                  <Line
                    key={id}
                    type="monotone"
                    dataKey={id}
                    stroke={LOCATION_COLORS[id] || "#2D5A27"}
                    strokeWidth={1.5}
                    dot={false}
                    activeDot={{ r: 4 }}
                  />
                ))}
                <Line
                  type="monotone"
                  dataKey="total"
                  stroke="#1E3E1A"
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
