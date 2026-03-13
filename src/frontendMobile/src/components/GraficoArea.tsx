import React from "react";
import { View, Text, Dimensions, StyleSheet } from "react-native";
import { LineChart } from "react-native-chart-kit";

interface AreaChartData {
  name: string;
  value: number;
}

interface AreaChartProps {
  data: AreaChartData[];
  title?: string;
  width?: number;
  height?: number;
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
  width = Dimensions.get("window").width - 64,
  height = 280,
  showTooltip = true,
  showGrid = true,
  areaColor = "#3b82f6",
  xAxisLabel = "",
  yAxisLabel = "",
  gradient = true,
}: AreaChartProps) {
  const labels = data.map((item) =>
    item.name.length > 6 ? item.name.substring(0, 6) + ".." : item.name
  );

  const valores = data.map((item) => item.value);

  const chartData = {
    labels,
    datasets: [
      {
        data: valores,
        color: (opacity = 1) => areaColor,
      },
    ],
  };

  const chartConfig = {
    backgroundGradientFrom: "#ffffff",
    backgroundGradientTo: "#ffffff",
    decimalPlaces: 2,
    color: (opacity = 1) => areaColor,
    labelColor: (opacity = 1) => `rgba(55, 65, 81, ${opacity})`,
    propsForDots: {
      r: "4",
      strokeWidth: "2",
      stroke: areaColor,
    },
    propsForBackgroundLines: {
      strokeWidth: showGrid ? 1 : 0,
      stroke: "#e5e7eb",
    },
    propsForLabels: {
      fontSize: 11,
    },
  };

  const total = data.reduce((sum, item) => sum + item.value, 0);
  const media = data.length > 0 ? total / data.length : 0;

  return (
    <View style={styles.container}>
      {title && (
        <Text style={styles.title}>
          {title}
        </Text>
      )}

      <LineChart
        data={chartData}
        width={width}
        height={height}
        yAxisLabel="R$ "
        yAxisSuffix=""
        yLabelsOffset={5}
        withInnerLines={showGrid}
        withOuterLines={false}
        withDots={true}
        fromZero
        chartConfig={chartConfig}
        bezier={true}
        style={styles.chartStyle}
        transparent={gradient}
      />

      {/* Resumo */}
      <View style={styles.resumoContainer}>
        <Text style={styles.resumoText}>
          <Text style={styles.resumoBold}>Total: </Text>
          {data.length} períodos
        </Text>
        <Text style={styles.resumoText}>
          <Text style={styles.resumoBold}>Média: </Text>
          R$ {media.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
        </Text>
      </View>

      {/* Legenda */}
      <View style={styles.legendaContainer}>
        <View style={[styles.legendaDot, { backgroundColor: areaColor }]} />
        <Text style={styles.legendaText}>Evolução</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
    marginVertical: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#0C1A2A",
    marginBottom: 16,
    textAlign: "center",
  },
  chartStyle: {
    borderRadius: 16,
    marginVertical: 8,
  },
  resumoContainer: {
    marginTop: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  resumoText: {
    fontSize: 14,
    color: "#64748b",
  },
  resumoBold: {
    fontWeight: "600",
    color: "#374151",
  },
  legendaContainer: {
    marginTop: 12,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  legendaDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  legendaText: {
    fontSize: 12,
    color: "#64748b",
    fontWeight: "500",
  },
});