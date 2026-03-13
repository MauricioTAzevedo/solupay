import { jsPDF } from 'jspdf';
import type {
  DadosRelatorio,
  TipoRelatorio,
  DadosFluxoCaixa,
  DadosProgressoObjetivos,
  DadosPatrimonioLiquido,
} from '../@types/relatorios';
import { relatorioService } from '../services/relatorios';
import logo from '/LOGO.jpg';

const PRIMARY_COLOR = '#051634';
const SUCCESS_COLOR = '#40B26D';
const ERROR_COLOR = '#BF0000';

export const gerarPDF = async (
  dados: DadosRelatorio,
  tipoRelatorio: TipoRelatorio,
  inicio: string,
  fim: string,
  userName: string = 'Usuário'
): Promise<void> => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  let yPosition = 80; 

  doc.setFillColor(255, 255, 255);
  doc.rect(0, 0, pageWidth, pageHeight, 'F');

  try {
    const logoWidth = 60;
    const logoHeight = 35;
    const logoX = (pageWidth - logoWidth) / 2;
    doc.addImage(logo, 'JPG', logoX, 15, logoWidth, logoHeight);
  } catch (error) {
    console.error('Erro ao carregar logo:', error);
  }

  doc.setFontSize(18);
  doc.setTextColor(PRIMARY_COLOR);
  doc.text(
    `Relatório de ${relatorioService.getNomeRelatorio(tipoRelatorio)}`,
    pageWidth / 2,
    60,
    { align: 'center' }
  );

  doc.setFontSize(12);
  doc.setTextColor(PRIMARY_COLOR);
  doc.text(`Usuário: ${userName}`, pageWidth / 2, 68, { align: 'center' });

  doc.setFontSize(11);
  doc.setTextColor(100, 100, 100);
  doc.text(
    `Período: ${formatarDataDisplay(inicio)} à ${formatarDataDisplay(fim)}`,
    pageWidth / 2,
    75,
    { align: 'center' }
  );

  doc.setDrawColor(64, 178, 109);
  doc.setLineWidth(0.8);
  doc.line(20, 92, pageWidth - 20, 92);

  if (relatorioService.isFluxoCaixa(dados)) {
    yPosition = gerarPDFFluxoCaixa(doc, dados, yPosition, pageWidth);
  } else if (relatorioService.isProgressoObjetivos(dados)) {
    yPosition = gerarPDFProgressoObjetivos(doc, dados, yPosition, pageWidth);
  } else if (relatorioService.isPatrimonioLiquido(dados)) {
    yPosition = gerarPDFPatrimonioLiquido(doc, dados, yPosition, pageWidth);
  }

  if (yPosition > pageHeight - 30) {
    doc.addPage();
    yPosition = 20;
  }

  doc.setDrawColor(64, 178, 109);
  doc.line(20, pageHeight - 20, pageWidth - 20, pageHeight - 20);

  yPosition = pageHeight - 15;
  doc.setFontSize(9);
  doc.setTextColor(100, 100, 100);
  doc.text(
    `Gerado em: ${new Date().toLocaleString('pt-BR')} - SoluPay Finance`,
    pageWidth / 2,
    yPosition,
    { align: 'center' }
  );

  doc.save(`relatorio_${tipoRelatorio}_${userName}_${inicio}_a_${fim}.pdf`);
};


const gerarPDFFluxoCaixa = (doc: jsPDF, dados: DadosFluxoCaixa, yPosition: number, pageWidth: number): number => {
  const statusColor =
    dados.status === 'Positivo'
      ? SUCCESS_COLOR
      : dados.status === 'Negativo'
      ? ERROR_COLOR
      : PRIMARY_COLOR;

  adicionarSecao(doc, 'RESUMO FINANCEIRO', yPosition + 8, pageWidth);
  yPosition += 22;

  yPosition = adicionarItemComValor(doc, 'Status', dados.status, yPosition, 20, statusColor);
  yPosition += 8;

  adicionarSecao(doc, 'TOTAIS', yPosition, pageWidth);
  yPosition += 10;

  yPosition = adicionarItemComValor(doc, 'Entradas', `R$ ${dados.totais.entradas.toFixed(2)}`, yPosition, 20);
  yPosition = adicionarItemComValor(doc, 'Saídas', `R$ ${dados.totais.saidas.toFixed(2)}`, yPosition, 20);
  yPosition = adicionarItemComValor(doc, 'Total Movimentado', `R$ ${dados.totais.movimentado.toFixed(2)}`, yPosition, 20);
  yPosition = adicionarItemComValor(
    doc,
    'Saldo Líquido',
    `R$ ${dados.totais.saldoLiquido.toFixed(2)}`,
    yPosition,
    20,
    dados.totais.saldoLiquido >= 0 ? SUCCESS_COLOR : ERROR_COLOR
  );
  yPosition += 12;

  adicionarSecao(doc, 'COMPOSIÇÃO', yPosition, pageWidth);
  yPosition += 10;

  yPosition = adicionarItemComValor(doc, 'Receitas', `R$ ${dados.componentes.receitas.toFixed(2)}`, yPosition, 20, SUCCESS_COLOR);
  yPosition = adicionarItemComValor(doc, 'Despesas', `R$ ${dados.componentes.despesas.toFixed(2)}`, yPosition, 20, ERROR_COLOR);
  yPosition = adicionarItemComValor(doc, 'Transações - Entradas', `R$ ${dados.componentes.transacoes.entradas.toFixed(2)}`, yPosition, 20);
  yPosition = adicionarItemComValor(doc, 'Transações - Saídas', `R$ ${dados.componentes.transacoes.saidas.toFixed(2)}`, yPosition, 20);
  yPosition = adicionarItemComValor(doc, 'Investimentos', `R$ ${dados.componentes.investimentos.toFixed(2)}`, yPosition, 20);

  if (Object.keys(dados.porContaBancaria).length > 0) {
    yPosition += 8;
    adicionarSecao(doc, 'MOVIMENTAÇÃO POR CONTA', yPosition, pageWidth);
    yPosition += 10;

    Object.entries(dados.porContaBancaria).forEach(([conta, valores]) => {
      doc.setFontSize(10);
      doc.setTextColor(PRIMARY_COLOR);
      yPosition = adicionarTexto(doc, `Conta: ${conta.substring(0, 12)}...`, yPosition, 25);

      yPosition = adicionarItemComValor(doc, 'Entradas', `R$ ${valores.entradas.toFixed(2)}`, yPosition, 30, SUCCESS_COLOR);
      yPosition = adicionarItemComValor(doc, 'Saídas', `R$ ${valores.saidas.toFixed(2)}`, yPosition, 30, ERROR_COLOR);
      yPosition += 5;
    });
  }

  return yPosition;
};


const gerarPDFProgressoObjetivos = (doc: jsPDF, dados: DadosProgressoObjetivos, yPosition: number, pageWidth: number): number => {
  const statusColor =
    dados.status === 'Concluído'
      ? SUCCESS_COLOR
      : dados.status === 'Em risco'
      ? ERROR_COLOR
      : PRIMARY_COLOR;

  adicionarSecao(doc, 'RESUMO FINANCEIRO', yPosition + 8, pageWidth);
  yPosition += 22;

  yPosition = adicionarItemComValor(doc, 'Status Geral', dados.status, yPosition, 20, statusColor);
  yPosition = adicionarItemComValor(doc, 'Quantidade de Objetivos', dados.resumoGeral.quantidadeObjetivos.toString(), yPosition, 20);
  yPosition = adicionarItemComValor(doc, 'Total em Metas', `R$ ${dados.resumoGeral.totalMetas.toFixed(2)}`, yPosition, 20);
  yPosition = adicionarItemComValor(doc, 'Total Acumulado', `R$ ${dados.resumoGeral.totalAcumulado.toFixed(2)}`, yPosition, 20);
  yPosition = adicionarItemComValor(
    doc,
    'Percentual Médio',
    `${dados.resumoGeral.percentualMedioConclusao}%`,
    yPosition,
    20,
    dados.resumoGeral.percentualMedioConclusao >= 50 ? SUCCESS_COLOR : ERROR_COLOR
  );
  yPosition += 12;

  adicionarSecao(doc, 'OBJETIVOS DETALHADOS', yPosition, pageWidth);
  yPosition += 10;

  dados.objetivos.forEach((objetivo, index) => {
    const objStatusColor =
      objetivo.status === 'Concluído'
        ? SUCCESS_COLOR
        : objetivo.status === 'Em risco'
        ? ERROR_COLOR
        : PRIMARY_COLOR;

    doc.setFontSize(11);
    doc.setTextColor(PRIMARY_COLOR);
    yPosition = adicionarTexto(doc, `${index + 1}. ${objetivo.titulo}`, yPosition, 20);

    yPosition = adicionarItemComValor(doc, 'Meta', `R$ ${objetivo.meta.toFixed(2)}`, yPosition, 25);
    yPosition = adicionarItemComValor(doc, 'Acumulado', `R$ ${objetivo.acumulado.toFixed(2)}`, yPosition, 25);
    yPosition = adicionarItemComValor(
      doc,
      'Conclusão',
      `${objetivo.percentualConcluido}%`,
      yPosition,
      25,
      objetivo.percentualConcluido >= 100
        ? SUCCESS_COLOR
        : objetivo.percentualConcluido >= 50
        ? PRIMARY_COLOR
        : ERROR_COLOR
    );
    yPosition = adicionarItemComValor(doc, 'Status', objetivo.status, yPosition, 25, objStatusColor);
    yPosition = adicionarItemComValor(doc, 'Meses Restantes', objetivo.mesesRestantes.toString(), yPosition, 25);
    yPosition = adicionarItemComValor(doc, 'Aporte Sugerido', `R$ ${objetivo.aporteSugeridoMensal.toFixed(2)}`, yPosition, 25);
    yPosition += 8;
  });

  return yPosition;
};


const gerarPDFPatrimonioLiquido = (doc: jsPDF, dados: DadosPatrimonioLiquido, yPosition: number, pageWidth: number): number => {
  adicionarSecao(doc, 'RESUMO FINANCEIRO', yPosition + 8, pageWidth);
  yPosition += 22;

  yPosition = adicionarItemComValor(doc, 'Patrimônio Total', `R$ ${dados.patrimonioTotal.toFixed(2)}`, yPosition, 20, SUCCESS_COLOR);
  yPosition += 12;

  adicionarSecao(doc, 'DISTRIBUIÇÃO', yPosition, pageWidth);
  yPosition += 10;

  yPosition = adicionarItemComValor(doc, 'Contas Bancárias', `R$ ${dados.distribuicao.contas.toFixed(2)} (${dados.percentual.liquidez}%)`, yPosition, 20);
  yPosition = adicionarItemComValor(doc, 'Investimentos', `R$ ${dados.distribuicao.investimentos.toFixed(2)} (${dados.percentual.investimentos}%)`, yPosition, 20);
  yPosition = adicionarItemComValor(doc, 'Objetivos Alcançados', `R$ ${dados.distribuicao.objetivosAlcancados.toFixed(2)} (${dados.percentual.objetivos}%)`, yPosition, 20);
  yPosition = adicionarItemComValor(doc, 'Despesas Pendentes', `R$ ${dados.distribuicao.despesasPendentes.toFixed(2)} (${dados.percentual.despesas}%)`, yPosition, 20, ERROR_COLOR);
  yPosition += 12;

  const mesesExibir = dados.evolucaoMeses.slice(-6);
  if (mesesExibir.length > 0) {
    adicionarSecao(doc, 'EVOLUÇÃO MENSAL (ÚLTIMOS 6 MESES)', yPosition, pageWidth);
    yPosition += 10;

    mesesExibir.forEach((mes) => {
      const mesFormatado = formatarMesAno(mes.mes);
      yPosition = adicionarItemComValor(doc, mesFormatado, `R$ ${mes.patrimonio.toFixed(2)}`, yPosition, 25);
    });
  }

  return yPosition;
};


const adicionarSecao = (doc: jsPDF, titulo: string, yPosition: number, _pageWidth: number): void => {
  doc.setFontSize(12);
  doc.setTextColor(PRIMARY_COLOR);
  doc.setFont('helvetica', 'bold');
  doc.text(titulo, 20, yPosition);
  doc.setFont('helvetica', 'normal');
};

const adicionarItemComValor = (
  doc: jsPDF,
  label: string,
  valor: string,
  yPosition: number,
  x: number,
  color: string = PRIMARY_COLOR
): number => {
  doc.setFontSize(10);
  doc.setTextColor(PRIMARY_COLOR);
  doc.text(`${label}:`, x, yPosition);

  const labelWidth = doc.getTextWidth(`${label}: `);
  doc.setTextColor(color);
  doc.text(valor, x + labelWidth, yPosition);

  return yPosition + 6;
};

const adicionarTexto = (doc: jsPDF, texto: string, yPosition: number, x: number, maxWidth: number = 170): number => {
  const lines = doc.splitTextToSize(texto, maxWidth);
  doc.text(lines, x, yPosition);
  return yPosition + lines.length * 5;
};

const formatarDataDisplay = (data: string): string => {
  return new Date(data).toLocaleDateString('pt-BR');
};

const formatarMesAno = (mesAno: string): string => {
  const [ano, mes] = mesAno.split('-');
  const meses = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
  return `${meses[parseInt(mes) - 1]}/${ano}`;
};