import React from "react";

interface ChartData {
  label: string;
  value: number;
  color?: string;
}

interface SimpleChartProps {
  data: ChartData[];
  title: string;
  maxValue?: number;
  height?: number;
}

const SimpleChart = ({
  data,
  title,
  maxValue,
  height = 200,
}: SimpleChartProps) => {
  const max = maxValue || Math.max(...data.map((d) => d.value), 1);

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">
        {title}
      </h3>
      <div className="space-y-2">
        {data.map((item, index) => (
          <div key={index} className="flex items-center justify-between">
            <span className="text-xs text-gray-600 dark:text-gray-400 w-20 truncate">
              {item.label}
            </span>
            <div className="flex items-center gap-2 flex-1 max-w-32">
              <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div
                  className={`h-2 rounded-full transition-all duration-300 ${
                    item.color || "bg-blue-500"
                  }`}
                  style={{
                    width: `${(item.value / max) * 100}%`,
                  }}
                />
              </div>
              <span className="text-xs text-gray-600 dark:text-gray-400 w-8 text-right">
                {item.value}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SimpleChart;
