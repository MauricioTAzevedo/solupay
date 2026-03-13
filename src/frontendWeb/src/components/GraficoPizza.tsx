import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface PieChartData {
  name: string;
  value: number;
  color?: string;
}

interface PieChartProps {
  data: PieChartData[];
  title?: string;
  width?: number | `${number}%`; 
  height?: number | `${number}%`;
  containerClassName?: string;
  showLegend?: boolean;
  showTooltip?: boolean;
  innerRadius?: number;
  outerRadius?: number;
  label?: boolean;
}

const DEFAULT_COLORS = [
  '#0088FE', '#00C49F', '#FFBB28', '#FF8042', 
  '#8884D8', '#82CA9D', '#FFC658', '#8DD1E1'
];

export default function GraficoPizza({
  data,
  title,
  width = '100%',
  height = 300,
  containerClassName = '',
  showLegend = true,
  showTooltip = true,
  innerRadius = 0,
  outerRadius = 150,
  label = false
}: PieChartProps) {
  const chartData = data.map((item, index) => ({
    name: item.name,
    value: item.value,
    color: item.color || DEFAULT_COLORS[index % DEFAULT_COLORS.length]
  }));

  return (
    <div className={`bg-white rounded-lg shadow-md p-6 ${containerClassName}`}>
      {title && (
        <h2 className="text-xl font-bold mb-4 text-slate-900">{title}</h2>
      )}
      
      <ResponsiveContainer width={width} height={height}>
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            innerRadius={innerRadius}
            outerRadius={outerRadius}
            paddingAngle={2}
            dataKey="value"
            label={label}
          >
            {chartData.map((entry, index) => (
              <Cell 
                key={`cell-${index}`} 
                fill={entry.color} 
              />
            ))}
          </Pie>
          
          {showTooltip && <Tooltip />}
          {showLegend && <Legend />}
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}