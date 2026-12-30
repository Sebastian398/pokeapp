"use client";
import { 
  Radar, RadarChart, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer 
} from "recharts";

interface RadarDataPoint {
  stat: string;
  value: number;
}

export default function StatRadar({ data, color }: { data: RadarDataPoint[]; color: string }) {
  return (
    <div className="w-full h-72 sm:h-80">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="65%" data={data}>
          {/* Sin telaraña: solo círculos de referencia sutiles */}
          <PolarRadiusAxis
            angle={90}
            domain={[0, 200]}
            tick={false}
            axisLine={false}
            stroke="#E5E7EB"
            strokeOpacity={0.5}
          />
          
          {/* Ejes hacia cada vértice con valores integrados */}
          <PolarAngleAxis
            dataKey="stat"
            tickLine={false}
            axisLine={false}
            tick={{ fill: "#374151", fontSize: 12, fontWeight: 700 }}
            tickFormatter={(value: string, index: number) => {
              const point = data[index];
              return `${value}: ${point?.value || 0}`;
            }}
          />
          
          <Radar
            name="Stats"
            dataKey="value"
            stroke={color}
            fill={color}
            fillOpacity={0.3}
            strokeWidth={2.5}
            dot={{ r: 4, fill: color, strokeWidth: 0 }}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}