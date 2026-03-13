import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface ContasSaldoData {
  name: string;
  saldo: number;
  cor?: string;
}

interface BarChartContasProps {
  data: ContasSaldoData[];
  title?: string;
  width?: number | `${number}%`;
  height?: number | `${number}%`;
  containerClassName?: string;
  showTooltip?: boolean;
  showGrid?: boolean;
  xAxisLabel?: string;
  yAxisLabel?: string;
  ordenarPorSaldo?: boolean;
}

export default function GraficoBarra({
  data,
  title,
  width = '100%',
  height = 300,
  containerClassName = '',
  showTooltip = true,
  showGrid = true,
  xAxisLabel = 'Contas Bancárias',
  yAxisLabel = 'Saldo (R$)',
  ordenarPorSaldo = true
}: BarChartContasProps) {

  const dadosOrdenados = ordenarPorSaldo 
    ? [...data].sort((a, b) => b.saldo - a.saldo)
    : data;

  const formatTooltip = (value: number) => {
    return [`R$ ${value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, 'Saldo'];
  };

  return (
    <div className={`bg-white rounded-lg shadow-md p-6 ${containerClassName}`}>
      {title && (
        <h2 className="text-xl font-bold mb-4 text-gray-800">{title}</h2>
      )}
      
      <ResponsiveContainer width={width} height={height}>
        <BarChart data={dadosOrdenados}>
          {showGrid && <CartesianGrid strokeDasharray="3 3" />}
          
          <XAxis 
            dataKey="name" 
            label={xAxisLabel ? { value: xAxisLabel, position: 'insideBottom', offset: -5 } : undefined}
          />
          
          <YAxis 
            label={yAxisLabel ? { value: yAxisLabel, angle: -90, position: 'insideLeft' } : undefined}
            tickFormatter={(value) => `${value.toLocaleString('pt-BR')}`}
          />
          
          {showTooltip && (
            <Tooltip 
              formatter={formatTooltip}
              labelFormatter={(label) => `Conta: ${label}`}
            />
          )}
          
          <Bar 
            dataKey="saldo" 
            radius={[4, 4, 0, 0]}
          >
            {dadosOrdenados.map((entry, index) => (
              <Cell 
                key={`cell-${index}`} 
                fill={entry.cor || (entry.saldo >= 0 ? '#22c55e' : '#ef4444')} 
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>

      {/* Resumo automático */}
      <div className="mt-4 flex justify-between text-sm text-gray-600">
        <span>
          <strong>Total Contas:</strong> {data.length}
        </span>
        <span className={data.reduce((sum, item) => sum + item.saldo, 0) >= 0 ? 'text-green-600' : 'text-red-600'}>
          <strong>Saldo Total:</strong> R$ {
            data.reduce((sum, item) => sum + item.saldo, 0)
              .toLocaleString('pt-BR', { minimumFractionDigits: 2 })
          }
        </span>
      </div>
    </div>
  );
}