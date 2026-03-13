import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface AreaChartData {
  name: string;
  value: number;
}

interface AreaChartProps {
  data: AreaChartData[];
  title?: string;
  width?: number | `${number}%`;
  height?: number | `${number}%`;
  containerClassName?: string;
  showTooltip?: boolean;
  showGrid?: boolean;
  areaColor?: string;
  xAxisLabel?: string;
  yAxisLabel?: string;
  gradient?: boolean;
}

export default function GraficoArea({
  data,
  title,
  width = '100%',
  height = 300,
  containerClassName = '',
  showTooltip = true,
  showGrid = true,
  areaColor = '#3b82f6',
  xAxisLabel,
  yAxisLabel,
  gradient = true
}: AreaChartProps) {
  return (
    <div className={`bg-white rounded-lg shadow-md p-6 ${containerClassName}`}>
      {title && (
        <h2 className="text-xl font-bold mb-4 text-gray-800">{title}</h2>
      )}
      
      <ResponsiveContainer width={width} height={height}>
        <AreaChart data={data}>
          {showGrid && <CartesianGrid strokeDasharray="3 3" />}
          
          <XAxis 
            dataKey="name" 
            label={xAxisLabel ? { value: xAxisLabel, position: 'insideBottom', offset: -5 } : undefined}
          />
          
          <YAxis 
            label={yAxisLabel ? { value: yAxisLabel, angle: -90, position: 'insideLeft' } : undefined}
          />
          
          {showTooltip && <Tooltip />}
          
          {gradient ? (
            <defs>
              <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={areaColor} stopOpacity={0.8}/>
                <stop offset="95%" stopColor={areaColor} stopOpacity={0.1}/>
              </linearGradient>
            </defs>
          ) : null}
          
          <Area 
            type="monotone" 
            dataKey="value" 
            stroke={areaColor}
            fill={gradient ? "url(#colorValue)" : areaColor}
            fillOpacity={gradient ? 1 : 0.6}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}