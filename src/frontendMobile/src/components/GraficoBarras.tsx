import React from "react";
import { View, Text, StyleSheet } from "react-native";

interface ContasSaldoData {
  name: string;
  saldo: number;
  cor?: string;
}

interface GraficoBarraProps {
  data: ContasSaldoData[];
  title?: string;
  width?: number;
  height?: number;
  xAxisLabel?: string;
  yAxisLabel?: string;
  ordenarPorSaldo?: boolean;
}

export default function GraficoBarra({
  data,
  title,
  ordenarPorSaldo = true,
}: GraficoBarraProps) {
  
  // 🔹 Ordenação por saldo
  const dadosOrdenados = ordenarPorSaldo
    ? [...data].sort((a, b) => b.saldo - a.saldo)
    : data;

  // 🔹 Total das contas
  const saldoTotal = data.reduce((sum, item) => sum + item.saldo, 0);

  const formatarValor = (valor: number) => {
    return valor.toLocaleString('pt-BR', { 
      minimumFractionDigits: 2, 
      maximumFractionDigits: 2 
    });
  };

  return (
    <View style={styles.container}>
      {title && <Text style={styles.title}>{title}</Text>}
      
      <View style={styles.rankingContainer}>
        {dadosOrdenados.map((conta, index) => (
          <View key={conta.name} style={styles.rankingItem}>
            <View style={styles.rankingLeft}>
              <View style={[
                styles.rankingPosition,
                index === 0 && styles.rankingFirst,
                index === 1 && styles.rankingSecond,
                index === 2 && styles.rankingThird
              ]}>
                <Text style={styles.rankingPositionText}>#{index + 1}</Text>
              </View>
              
              <View style={styles.contaInfo}>
                <Text style={styles.rankingName} numberOfLines={1}>
                  {conta.name}
                </Text>
                <Text style={styles.contaStatus}>
                  {conta.saldo >= 0 ? 'Positivo' : 'Negativo'}
                </Text>
              </View>
            </View>
            
            <Text 
              style={[
                styles.rankingValue,
                conta.saldo >= 0 ? styles.positivo : styles.negativo
              ]}
            >
              R$ {formatarValor(conta.saldo)}
            </Text>
          </View>
        ))}
      </View>

      {/* RESUMO E TOTAIS */}
      <View style={styles.footer}>
        <View style={styles.totaisContainer}>
          <View style={styles.totalItem}>
            <Text style={styles.totalLabel}>Total de Contas:</Text>
            <Text style={styles.totalValue}>{data.length}</Text>
          </View>
          
          <View style={styles.totalItem}>
            <Text style={styles.totalLabel}>Saldo Total:</Text>
            <Text style={[
              styles.totalValue, 
              saldoTotal >= 0 ? styles.positivo : styles.negativo
            ]}>
              R$ {formatarValor(saldoTotal)}
            </Text>
          </View>
        </View>

        <View style={styles.resumoContainer}>
          <View style={styles.resumoItem}>
            <View style={[styles.resumoDot, styles.positivoDot]} />
            <Text style={styles.resumoText}>
              Positivas: {data.filter(item => item.saldo >= 0).length}
            </Text>
          </View>
          
          <View style={styles.resumoItem}>
            <View style={[styles.resumoDot, styles.negativoDot]} />
            <Text style={styles.resumoText}>
              Negativas: {data.filter(item => item.saldo < 0).length}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginVertical: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#0C1A2A",
    marginBottom: 16,
    textAlign: "center",
  },
  rankingContainer: {
    marginBottom: 16,
  },
  rankingItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  rankingLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  rankingPosition: {
    backgroundColor: "#64748b",
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  rankingFirst: {
    backgroundColor: "#f59e0b",
  },
  rankingSecond: {
    backgroundColor: "#94a3b8",
  },
  rankingThird: {
    backgroundColor: "#d97706",
  },
  rankingPositionText: {
    color: "white",
    fontSize: 12,
    fontWeight: "bold",
  },
  contaInfo: {
    flex: 1,
  },
  rankingName: {
    fontSize: 15,
    color: "#1e293b",
    fontWeight: "600",
    marginBottom: 2,
  },
  contaStatus: {
    fontSize: 12,
    color: "#64748b",
  },
  rankingValue: {
    fontSize: 15,
    fontWeight: "700",
  },
  positivo: {
    color: "#16a34a",
  },
  negativo: {
    color: "#dc2626",
  },
  footer: {
    borderTopWidth: 1,
    borderTopColor: "#e2e8f0",
    paddingTop: 16,
  },
  totaisContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  totalItem: {
    alignItems: "center",
  },
  totalLabel: {
    fontSize: 12,
    color: "#64748b",
    marginBottom: 4,
  },
  totalValue: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1e293b",
  },
  resumoContainer: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 20,
  },
  resumoItem: {
    flexDirection: "row",
    alignItems: "center",
  },
  resumoDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  positivoDot: {
    backgroundColor: "#16a34a",
  },
  negativoDot: {
    backgroundColor: "#dc2626",
  },
  resumoText: {
    fontSize: 12,
    color: "#64748b",
    fontWeight: "500",
  },
});