import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons'; 
import { Investment } from '../services/hooks/useInvestments';

type Props = {
  investment: Investment;
  onOpenResgate: (investment: Investment) => void;
  onOpenDetalhe: (tipo: string) => void; 
};

const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
};

const formatDate = (dateString?: string): string => {
  if (!dateString || dateString === 'N/A') return 'N/A';
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', { timeZone: 'UTC' });
  } catch (e) { return 'Data Inválida'; }
};

export const InvestmentCard = ({ investment, onOpenResgate, onOpenDetalhe }: Props) => {
  const { _tipoInvestimento, valorAplicado, valorAtual, dataVencimento, rendimento } = investment;
  
  const rendimentoTexto = `${rendimento}%`;

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <MaterialCommunityIcons name="chart-bar" size={24} color="#051634" />
        <Text style={styles.title}>{_tipoInvestimento}</Text>
      </View>
      
      <View style={styles.body}>
        <View style={styles.row}>
          <Text style={styles.label}>Valor Aplicado:</Text>
          <Text style={styles.value}>{formatCurrency(valorAplicado)}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Vencimento:</Text>
          <Text style={styles.value}>{formatDate(dataVencimento)}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Rendimento:</Text>
          <Text style={styles.value}>{rendimentoTexto}</Text>
        </View>
        <View style={[styles.row, { marginTop: 8 }]}>
          <Text style={styles.labelAtual}>Valor Atual:</Text>
          <Text style={styles.valueAtual}>{formatCurrency(valorAtual)}</Text>
        </View>
      </View>
      
      <View style={styles.footer}>
        <TouchableOpacity style={styles.iconButton} onPress={() => onOpenDetalhe(_tipoInvestimento)}>
          <MaterialCommunityIcons name="magnify" size={24} color="#555" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.button} onPress={() => onOpenResgate(investment)}>
          <MaterialCommunityIcons name="arrow-down-bold-box-outline" size={20} color="white" />
          <Text style={styles.buttonText}>Resgatar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E7ECF3',
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
    marginBottom: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    paddingBottom: 12,
    marginBottom: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#051634',
    marginLeft: 12,
    flex: 1,
    flexWrap: 'wrap',
  },
  body: {
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  label: {
    color: '#6b7280',
    fontSize: 14,
    flex: 1,
  },
  value: {
    fontWeight: '500',
    fontSize: 14,
    color: '#374151',
    textAlign: 'right',
    flex: 1,
  },
  labelAtual: {
    color: '#4b5563',
    fontSize: 16,
    flex: 1,
  },
  valueAtual: {
    fontWeight: 'bold',
    fontSize: 16,
    color: '#16a34a',
    textAlign: 'right',
    flex: 1,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingTop: 16,
  },
  iconButton: {
    padding: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#051634',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  buttonText: {
    color: 'white',
    fontWeight: '600',
    marginLeft: 8,
    fontSize: 14,
  },
});
