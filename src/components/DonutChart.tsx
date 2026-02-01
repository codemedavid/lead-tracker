interface DonutChartData {
  label: string;
  value: number;
  color: string;
}

interface DonutChartProps {
  data: DonutChartData[];
  total: number;
}

export function DonutChart({ data, total }: DonutChartProps) {
  const size = 200;
  const strokeWidth = 30;
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;

  const segments = data.map((item, index) => {
    const percent = total > 0 ? item.value / total : 0;
    const dashArray = `${circumference * percent} ${circumference}`;
    const previousCumulative = data.slice(0, index).reduce((sum, i) => sum + (total > 0 ? i.value / total : 0), 0);
    const offset = circumference - (circumference * previousCumulative);

    return {
      ...item,
      dashArray,
      offset,
      percent,
    };
  });

  return (
    <div className="relative flex items-center justify-center">
      <svg width={size} height={size} className="transform -rotate-90">
        {/* Background circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#E5E7EB"
          strokeWidth={strokeWidth}
          className="dark:stroke-gray-700"
        />
        
        {/* Data segments */}
        {segments.map((segment, index) => (
          <circle
            key={index}
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={segment.color}
            strokeWidth={strokeWidth}
            strokeDasharray={segment.dashArray}
            strokeDashoffset={segment.offset}
            strokeLinecap="round"
            className="transition-all duration-500"
          />
        ))}
      </svg>
      
      {/* Center text */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-bold text-gray-900 dark:text-white">
          {total}
        </span>
        <span className="text-xs text-gray-500 dark:text-gray-400">
          Total leads
        </span>
      </div>
    </div>
  );
}
