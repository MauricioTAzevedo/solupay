import '../styles/global.css';

interface IndicadoresProps {
  icon: React.ReactNode; 
  title: string;
  value: string;
  iconClassName?: string;
  titleClassName?: string;
  valueClassName?: string;
  containerClassName?: string;
  valuePrefix?: string;
}

export default function Indicadores({
  icon,
  title,
  value,
  iconClassName = '',
  titleClassName = '',
  valueClassName = '',
  containerClassName = '',
  valuePrefix = ''
}: IndicadoresProps) {
  return (
    <div
      className={`
        bg-white rounded-lg shadow-md 
        w-full max-w-xs sm:max-w-sm md:max-w-md 
        h-auto p-4
        ${containerClassName}
      `}
    >
      {/* Ícone + Título */}
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 items-center">
        <div className={`flex items-center justify-center col-span-1 ${iconClassName}`}>
          {icon}
        </div>

        <div className="flex items-center justify-start col-span-2 sm:col-span-3">
          <h2 className={`text-sm sm:text-base md:text-lg font-semibold ${titleClassName}`}>
            {title}
          </h2>
        </div>
      </div>

      {/* Valor */}
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 items-center mt-3">
        <div className="flex justify-end col-span-1">
          {valuePrefix && (
            <p className={`text-xs sm:text-sm md:text-base ${titleClassName}`}>
              {valuePrefix}
            </p>
          )}
        </div>

        <div className="flex items-center justify-end col-span-2 sm:col-span-3">
          <h2 className={`text-2xl sm:text-3xl md:text-4xl ${valueClassName}`}>
            {value}
          </h2>
        </div>
      </div>
    </div>
  );
}
