export const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
};

export const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('pt-BR', {
    timeZone: 'UTC',
    month: '2-digit',
    year: 'numeric'
  });
};

export function getValorNumerico(valor: number | string | { $numberDecimal: string } | null | undefined): number {
  if (typeof valor === 'number') {
    return valor;
  }
  if (typeof valor === 'object' && valor !== null && valor.$numberDecimal) {
    return parseFloat(valor.$numberDecimal);
  }
  if (typeof valor === 'string') {
    const num = parseFloat(valor);
    return isNaN(num) ? 0 : num;
  }
  return 0;
}