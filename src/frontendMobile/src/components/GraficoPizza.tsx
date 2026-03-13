import React from 'react';
import { View, Text, Dimensions, StyleSheet } from 'react-native';
import { PieChart } from 'react-native-chart-kit';

interface PieChartData {
  name: string;
  value: number;
  color?: string;
}

interface PieChartProps {
  data: PieChartData[];
  title?: string;
  width?: number;
  height?: number;
  containerClassName?: string;
  showLegend?: boolean;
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
  width = Dimensions.get('window').width - 32,
  height = 300,
  showLegend = true,
}: PieChartProps) {

  const chartData = data.map((item, index) => ({
    name: item.name,
    population: item.value,
    color: item.color || DEFAULT_COLORS[index % DEFAULT_COLORS.length],
    legendFontColor: '#7F7F7F',
    legendFontSize: 12,
  }));

  const chartConfig = {
    backgroundColor: '#ffffff',
    backgroundGradientFrom: '#ffffff',
    backgroundGradientTo: '#ffffff',
    color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
    strokeWidth: 2,
    decimalPlaces: 2,
  };

  const paddingLeft = "60";

  return (
    <View style={styles.container}>
      {title && <Text style={styles.title}>{title}</Text>}

      <View style={styles.chartWrapper}>
        <PieChart
          data={chartData}
          width={width}
          height={height}
          chartConfig={chartConfig}
          accessor="population"
          backgroundColor="transparent"
          paddingLeft={paddingLeft}
          absolute={false}
          hasLegend={false}
        />
      </View>

      {showLegend && (
        <View style={styles.legendContainer}>
          {chartData.map((item, index) => (
            <View key={index} style={styles.legendItem}>
              <View style={[styles.legendColor, { backgroundColor: item.color }]} />
              <Text style={styles.legendLabel}>{item.name}</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  title: {
    textAlign: "left",
    fontSize: 18,
    fontWeight: "bold",
    color: "#0f172a",
    marginBottom: 12,
  },
  chartWrapper: {
    alignItems: "flex-start", // 👈 puxar o gráfico para a esquerda
    width: "100%",
  },
  legendContainer: {
    marginTop: 16,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "flex-start",
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: 16,
    marginBottom: 8,
  },
  legendColor: {
    width: 10,
    height: 10,
    borderRadius: 50,
    marginRight: 6,
  },
  legendLabel: {
    fontSize: 12,
    color: "#475569",
  },
});
