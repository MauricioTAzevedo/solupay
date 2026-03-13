import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { UsersIcon, CreditCardIcon, ArrowDownCircleIcon, CalendarDaysIcon, MagnifyingGlassIcon, PencilIcon, TrashIcon } from "react-native-heroicons/outline";
import { PieChart } from 'react-native-chart-kit';
import type { Grupo } from '../@types/grupo';

const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
};
const formatDate = (dateString?: string): string => {
  if (!dateString) return 'N/A';
  return new Date(dateString).toLocaleDateString('pt-BR', { timeZone: 'UTC' });
};
const getValorNumerico = (valor: any): number => {
  if (typeof valor === 'number') return valor;
  if (valor && valor.$numberDecimal) return parseFloat(valor.$numberDecimal);
  return 0;
};

const MOCK_CHART_DATA = [
  { name: 'Membro 1', population: 40, color: '#DC2626', legendFontColor: '#333', legendFontSize: 12 },
  { name: 'Membro 3', population: 35, color: '#16A34A', legendFontColor: '#333', legendFontSize: 12 },
  { name: 'Membro 2', population: 25, color: '#071E31', legendFontColor: '#333', legendFontSize: 12 },
];
const chartConfig = { color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})` };
const cardWidth = Dimensions.get('window').width - 32;

interface GrupoCardProps {
  grupo: Grupo;
  onEditClick: (grupo: Grupo) => void;
  onDeleteClick: (grupo: Grupo) => void;
  onDetalheClick: (id: string) => void;
}

export function GrupoCard({ grupo, onEditClick, onDeleteClick, onDetalheClick }: GrupoCardProps) {
  const nome = grupo._nomeGrupo || "Grupo sem nome";
  const descricao = grupo._descricao || "Sem descrição.";
  const membrosCount = (grupo._membros || []).length;
  const valorExibido = getValorNumerico(grupo.valorRateio);
  const diaPagamento = grupo.diaPagamento || 10;
  const dataVencimento = grupo.dataVencimento ? formatDate(grupo.dataVencimento) : "N/A";

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <UsersIcon size={28} color="#0D3B66" />
        <Text style={styles.title}>{nome}</Text>
      </View>

      <Text style={styles.description}>{descricao}</Text>

      <View style={styles.metaGrid}>
        <View style={styles.metaItem}>
          <UsersIcon size={16} color="#555" />
          <Text style={styles.metaLabel}>Membros:</Text>
          <Text style={styles.metaValue}>{membrosCount}</Text>
        </View>
        <View style={styles.metaItem}>
          <CreditCardIcon size={16} color="#555" />
          <Text style={styles.metaLabel}>Pagamento:</Text>
          <Text style={styles.metaValue}>Dia {diaPagamento}</Text>
        </View>
        <View style={styles.metaItem}>
          <ArrowDownCircleIcon size={16} color="#DC2626" />
          <Text style={styles.metaLabel}>Despesa:</Text>
          <Text style={[styles.metaValue, { color: '#DC2626', fontWeight: 'bold' }]}>
            {formatCurrency(valorExibido)}
          </Text>
        </View>
        <View style={styles.metaItem}>
          <CalendarDaysIcon size={16} color="#555" />
          <Text style={styles.metaLabel}>Vencimento:</Text>
          <Text style={styles.metaValue}>{dataVencimento}</Text>
        </View>
      </View>

      <View>
        <Text style={styles.chartTitle}>Contribuição:</Text>
        <PieChart
          data={MOCK_CHART_DATA}
          width={cardWidth - 40}
          height={180}
          chartConfig={chartConfig}
          accessor={"population"}
          backgroundColor={"transparent"}
          paddingLeft={"10"}
          hasLegend={true}
        />
      </View>

      <View style={styles.footer}>
        <TouchableOpacity onPress={() => onDetalheClick(grupo._id)} style={styles.iconButton}>
          <MagnifyingGlassIcon size={22} color="#555" />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => onEditClick(grupo)} style={styles.iconButton}>
          <PencilIcon size={22} color="#555" />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => onDeleteClick(grupo)} style={styles.iconButton}>
          <TrashIcon size={22} color="#555" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E7ECF3',
    padding: 20,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
  },
  description: {
    color: '#555',
    marginBottom: 20,
  },
  metaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    width: '48%',
  },
  metaLabel: {
    color: '#555',
    fontSize: 14,
  },
  metaValue: {
    color: '#333',
    fontSize: 14,
    fontWeight: '600',
  },
  chartTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingTop: 16,
    marginTop: 16,
  },
  iconButton: {
    padding: 8,
  },
});