import React from 'react';
import { View, Text } from 'react-native';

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
    <View className={`bg-white rounded-lg shadow-sm w-full aspect-[1.9] ${containerClassName}`}>
      {/* Primeira linha: Ícone e Título */}
      <View className='flex-row items-center p-4'>
        <View className={`justify-center items-center mr-3 ${iconClassName}`}>
          {icon}
        </View>

        <View className='flex-1 justify-start'>
          <Text className={`text-base font-semibold ${titleClassName}`}>
            {title}
          </Text>
        </View>
      </View>

      {/* Segunda linha: Prefixo e Valor */}
      <View className='flex-row items-end justify-between p-4 flex-1'>
        <View className='justify-end'>
          {valuePrefix && (
            <Text className={`text-base font-medium ${titleClassName}`}>
              {valuePrefix}
            </Text>
          )}
        </View>

        <View className='justify-start flex-1 ml-2'>
          <Text className={`text-2xl font-bold ${valueClassName}`}>
            {value}
          </Text>
        </View>
      </View>
    </View>
  );
}