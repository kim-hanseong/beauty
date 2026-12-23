import React from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
} from "recharts";
import styles from "./SkinGraphWidget.module.css";

interface ChartDataPoint {
  day: number;
  score: number | null;
}

interface SkinGraphBodyProps {
  chartData: ChartDataPoint[];
}

export const SkinGraphBody: React.FC<SkinGraphBodyProps> = ({ chartData }) => {
  return (
    <div className={styles.graphContainer}>
      <ResponsiveContainer width="100%" height={280}>
        <LineChart
          data={chartData}
          margin={{ top: 10, right: 10, left: -25, bottom: 0 }}
        >
          <XAxis
            dataKey="day"
            stroke="#6b7280"
            fontSize={11}
            tickFormatter={(val) => `${val}일`}
            tickLine={false}
            axisLine={{ stroke: "#333333" }}
          />

          <ReferenceLine y={25} stroke="#e5e7eb" strokeDasharray="3 3" />
          <ReferenceLine y={50} stroke="#e5e7eb" strokeDasharray="3 3" />
          <ReferenceLine y={75} stroke="#e5e7eb" strokeDasharray="3 3" />

          <Tooltip
            contentStyle={{
              background: "#1e1e1e",
              border: "1px solid #333333",
              borderRadius: "8px",
              fontSize: "12px",
              color: "#f3f4f6",
              boxShadow: "0 4px 12px rgba(0,0,0,0.5)",
            }}
            formatter={(value) =>
              value !== null ? [`${value}점`, "컨디션 점수"] : ["기록 없음", ""]
            }
            labelFormatter={(label) => `${label}일`}
          />
          <Line
            type="linear"
            dataKey="score"
            stroke="#5f8f7e"
            strokeWidth={2}
            dot={{ fill: "#f1f2f3", r: 6, strokeWidth: 1 }}
            activeDot={{ r: 5, stroke: "#ffffff", strokeWidth: 1 }}
            connectNulls={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};
