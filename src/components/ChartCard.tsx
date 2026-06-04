import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card } from "./ui";

export interface ChartPoint {
  date: string;
  value: number;
}

interface ChartCardProps {
  title: string;
  data: ChartPoint[];
  goal?: number;
  // Format a y value for axis + tooltip (e.g. seconds -> M:SS).
  format?: (v: number) => string;
  // Run is lower-is-better; flip the axis so improvement trends up.
  invertY?: boolean;
}

export default function ChartCard({ title, data, goal, format, invertY }: ChartCardProps) {
  const fmt = format ?? ((v: number) => String(v));

  return (
    <Card>
      <h3 className="mb-3 text-base font-semibold text-slate-100">{title}</h3>
      {data.length === 0 ? (
        <p className="py-8 text-center text-sm text-slate-500">
          No test entries yet. Log a test to see the trend.
        </p>
      ) : (
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: -8 }}>
            <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" />
            <XAxis
              dataKey="date"
              tick={{ fill: "#94a3b8", fontSize: 11 }}
              tickFormatter={(d: string) => d.slice(5)}
              stroke="#334155"
            />
            <YAxis
              tick={{ fill: "#94a3b8", fontSize: 11 }}
              tickFormatter={fmt}
              reversed={invertY}
              domain={["auto", "auto"]}
              width={48}
              stroke="#334155"
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "#0f172a",
                border: "1px solid #334155",
                borderRadius: 12,
                color: "#e2e8f0",
              }}
              formatter={(v) => [fmt(Number(v)), "Value"]}
            />
            {goal !== undefined && (
              <ReferenceLine
                y={goal}
                stroke="#34d399"
                strokeDasharray="4 4"
                label={{ value: "Goal", fill: "#34d399", fontSize: 11, position: "insideTopRight" }}
              />
            )}
            <Line
              type="monotone"
              dataKey="value"
              stroke="#38bdf8"
              strokeWidth={2}
              dot={{ r: 3, fill: "#38bdf8" }}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </Card>
  );
}
