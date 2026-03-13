import * as Print from "expo-print";
import * as FileSystem from "expo-file-system/legacy";
import { Asset } from "expo-asset";
import { relatorioService } from "../services/relatorios";
import { DadosRelatorio, TipoRelatorio } from "@/@types/relatorios";

async function getLogoBase64(): Promise<string> {
  try {
    const asset = Asset.fromModule(require("../../assets/Logo.png"));
    await asset.downloadAsync();
    
    if (asset.localUri) {
      const base64 = await FileSystem.readAsStringAsync(asset.localUri, {
        encoding: FileSystem.EncodingType.Base64,
      });
      return `data:image/png;base64,${base64}`;
    }
    
    return 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';
  } catch (error) {
    console.error('❌ Erro ao carregar logo:', error);
    return 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';
  }
}

export async function gerarPDF(
  dados: DadosRelatorio,
  tipoRelatorio: TipoRelatorio,
  inicio: string | number | Date,
  fim: string | number | Date,
  userName = "Usuário"
): Promise<string> {
  try {
    console.log('📄 Gerando PDF...');

    const logoBase64 = await getLogoBase64();
    console.log('✅ Logo carregada em base64');

    let htmlContent = `
      <html>
      <head>
        <meta charset="UTF-8" />
        <style>
          body {
            font-family: Arial, sans-serif;
            padding: 20px;
            color: #051634;
          }
          .header {
            text-align: center;
            margin-bottom: 30px;
          }
          .logo {
            width: 120px;
            margin-bottom: 10px;
          }
          h1 {
            font-size: 22px;
            margin-bottom: 10px;
            color: #051634;
          }
          h2 {
            margin-top: 25px;
            font-size: 18px;
            border-bottom: 2px solid #40B26D;
            padding-bottom: 4px;
            color: #051634;
          }
          h3 {
            font-size: 16px;
            color: #051634;
            margin-top: 15px;
          }
          .info-line {
            margin: 5px 0;
            font-size: 14px;
          }
          .label {
            font-weight: bold;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 10px;
            margin-bottom: 20px;
          }
          table th, table td {
            padding: 10px;
            border-bottom: 1px solid #ddd;
            text-align: left;
          }
          table th {
            background-color: #f5f5f5;
            font-weight: bold;
          }
          .positivo { 
            color: #40B26D;
            font-weight: bold;
          }
          .negativo { 
            color: #BF0000;
            font-weight: bold;
          }
          .footer {
            margin-top: 40px;
            padding-top: 20px;
            border-top: 1px solid #ddd;
            text-align: center;
            font-size: 12px;
            color: #777;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <img class="logo" src="${logoBase64}" alt="Logo SoluPay" />
          <h1>Relatório de ${relatorioService.getNomeRelatorio(tipoRelatorio)}</h1>
          <div class="info-line"><strong>Usuário:</strong> ${userName}</div>
          <div class="info-line">
            <strong>Período:</strong> 
            ${new Date(inicio).toLocaleDateString("pt-BR")} até 
            ${new Date(fim).toLocaleDateString("pt-BR")}
          </div>
        </div>
    `;

    if (relatorioService.isFluxoCaixa(dados)) {
      htmlContent += `
        <h2>Status Financeiro</h2>
        <p>
          <span class="label">Status do Período:</span>
          <span class="${dados.status === "Positivo" ? "positivo" : dados.status === "Negativo" ? "negativo" : ""}">
            ${dados.status}
          </span>
        </p>

        <h2>Resumo de Movimentações</h2>
        <table>
          <thead>
            <tr>
              <th>Tipo</th>
              <th style="text-align: right;">Valor</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>💰 Total de Entradas</td>
              <td style="text-align: right;" class="positivo">R$ ${dados.totais.entradas.toFixed(2)}</td>
            </tr>
            <tr>
              <td>💸 Total de Saídas</td>
              <td style="text-align: right;" class="negativo">R$ ${dados.totais.saidas.toFixed(2)}</td>
            </tr>
            <tr>
              <td>🔄 Total Movimentado</td>
              <td style="text-align: right;">R$ ${dados.totais.movimentado.toFixed(2)}</td>
            </tr>
            <tr style="background-color: #f9f9f9;">
              <td><strong>📊 Saldo Líquido</strong></td>
              <td style="text-align: right;" class="${dados.totais.saldoLiquido >= 0 ? "positivo" : "negativo"}">
                <strong>R$ ${dados.totais.saldoLiquido.toFixed(2)}</strong>
              </td>
            </tr>
          </tbody>
        </table>

        <h2>Composição Detalhada</h2>
        <table>
          <thead>
            <tr>
              <th>Categoria</th>
              <th style="text-align: right;">Valor</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>📈 Receitas</td>
              <td style="text-align: right;">R$ ${dados.componentes.receitas.toFixed(2)}</td>
            </tr>
            <tr>
              <td>📉 Despesas</td>
              <td style="text-align: right;">R$ ${dados.componentes.despesas.toFixed(2)}</td>
            </tr>
            <tr>
              <td>🔄 Transações - Entradas</td>
              <td style="text-align: right;">R$ ${dados.componentes.transacoes.entradas.toFixed(2)}</td>
            </tr>
            <tr>
              <td>🔄 Transações - Saídas</td>
              <td style="text-align: right;">R$ ${dados.componentes.transacoes.saidas.toFixed(2)}</td>
            </tr>
            <tr>
              <td>📊 Investimentos</td>
              <td style="text-align: right;">R$ ${dados.componentes.investimentos.toFixed(2)}</td>
            </tr>
          </tbody>
        </table>
      `;

      if (Object.keys(dados.porContaBancaria).length > 0) {
        htmlContent += `
          <h2>Movimentação por Conta Bancária</h2>
          <table>
            <thead>
              <tr>
                <th>Conta</th>
                <th style="text-align: right;">Entradas</th>
                <th style="text-align: right;">Saídas</th>
              </tr>
            </thead>
            <tbody>
        `;
        
        Object.entries(dados.porContaBancaria).forEach(([conta, valores]) => {
          htmlContent += `
            <tr>
              <td>${conta}</td>
              <td style="text-align: right;" class="positivo">R$ ${valores.entradas.toFixed(2)}</td>
              <td style="text-align: right;" class="negativo">R$ ${valores.saidas.toFixed(2)}</td>
            </tr>
          `;
        });
        
        htmlContent += `
            </tbody>
          </table>
        `;
      }
    }

    if (relatorioService.isProgressoObjetivos(dados)) {
      htmlContent += `
        <h2>Resumo Geral</h2>
        <table>
          <tbody>
            <tr>
              <td><strong>Status</strong></td>
              <td>${dados.status}</td>
            </tr>
            <tr>
              <td><strong>🎯 Quantidade de Objetivos</strong></td>
              <td>${dados.resumoGeral.quantidadeObjetivos}</td>
            </tr>
            <tr>
              <td><strong>💰 Total em Metas</strong></td>
              <td>R$ ${dados.resumoGeral.totalMetas.toFixed(2)}</td>
            </tr>
            <tr>
              <td><strong>📊 Total Acumulado</strong></td>
              <td>R$ ${dados.resumoGeral.totalAcumulado.toFixed(2)}</td>
            </tr>
            <tr>
              <td><strong>📈 Percentual Médio</strong></td>
              <td>${dados.resumoGeral.percentualMedioConclusao.toFixed(1)}%</td>
            </tr>
          </tbody>
        </table>

        <h2>Detalhamento dos Objetivos</h2>
      `;

      dados.objetivos.forEach((obj, idx) => {
        htmlContent += `
          <h3>${idx + 1}. ${obj.titulo}</h3>
          <table>
            <tbody>
              <tr>
                <td><strong>🎯 Meta</strong></td>
                <td>R$ ${obj.meta.toFixed(2)}</td>
              </tr>
              <tr>
                <td><strong>💰 Acumulado</strong></td>
                <td>R$ ${obj.acumulado.toFixed(2)}</td>
              </tr>
              <tr>
                <td><strong>📊 Conclusão</strong></td>
                <td class="${obj.percentualConcluido >= 100 ? 'positivo' : ''}">${obj.percentualConcluido.toFixed(1)}%</td>
              </tr>
              <tr>
                <td><strong>📅 Data Início</strong></td>
                <td>${new Date(obj.dataInicio).toLocaleDateString('pt-BR')}</td>
              </tr>
              <tr>
                <td><strong>⏱️ Status</strong></td>
                <td>${obj.status}</td>
              </tr>
              <tr>
                <td><strong>📈 Aporte Mensal Médio</strong></td>
                <td>R$ ${obj.aporteMensalMedio.toFixed(2)}</td>
              </tr>
              <tr>
                <td><strong>💡 Aporte Sugerido</strong></td>
                <td>R$ ${obj.aporteSugeridoMensal.toFixed(2)}</td>
              </tr>
            </tbody>
          </table>
        `;
      });
    }

    if (relatorioService.isPatrimonioLiquido(dados)) {
      htmlContent += `
        <h2>Patrimônio Total</h2>
        <p style="font-size: 24px; color: #40B26D; font-weight: bold;">
          R$ ${dados.patrimonioTotal.toFixed(2)}
        </p>

        <h2>Distribuição do Patrimônio</h2>
        <table>
          <thead>
            <tr>
              <th>Categoria</th>
              <th style="text-align: right;">Valor</th>
              <th style="text-align: right;">Percentual</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>💳 Contas Bancárias</td>
              <td style="text-align: right;">R$ ${dados.distribuicao.contas.toFixed(2)}</td>
              <td style="text-align: right;">${dados.percentual.liquidez}</td>
            </tr>
            <tr>
              <td>📈 Investimentos</td>
              <td style="text-align: right;">R$ ${dados.distribuicao.investimentos.toFixed(2)}</td>
              <td style="text-align: right;">${dados.percentual.investimentos}</td>
            </tr>
            <tr>
              <td>🎯 Objetivos Alcançados</td>
              <td style="text-align: right;">R$ ${dados.distribuicao.objetivosAlcancados.toFixed(2)}</td>
              <td style="text-align: right;">${dados.percentual.objetivos}</td>
            </tr>
            <tr>
              <td>⚠️ Despesas Pendentes</td>
              <td style="text-align: right;">R$ ${dados.distribuicao.despesasPendentes.toFixed(2)}</td>
              <td style="text-align: right;">${dados.percentual.despesas}</td>
            </tr>
          </tbody>
        </table>
      `;

      if (dados.evolucaoMeses && dados.evolucaoMeses.length > 0) {
        htmlContent += `
          <h2>Evolução Mensal</h2>
          <table>
            <thead>
              <tr>
                <th>Mês</th>
                <th style="text-align: right;">Contas</th>
                <th style="text-align: right;">Investimentos</th>
                <th style="text-align: right;">Patrimônio</th>
              </tr>
            </thead>
            <tbody>
        `;
        
        dados.evolucaoMeses.forEach((mes) => {
          htmlContent += `
            <tr>
              <td>${mes.mes}</td>
              <td style="text-align: right;">R$ ${mes.contas.toFixed(2)}</td>
              <td style="text-align: right;">R$ ${mes.investimentos.toFixed(2)}</td>
              <td style="text-align: right;"><strong>R$ ${mes.patrimonio.toFixed(2)}</strong></td>
            </tr>
          `;
        });
        
        htmlContent += `
            </tbody>
          </table>
        `;
      }
    }

    htmlContent += `
        <div class="footer">
          <p>Relatório gerado em ${new Date().toLocaleString("pt-BR")}</p>
          <p><strong>SoluPay Finance</strong> - Sistema de Gestão Financeira Individual</p>
        </div>
      </body>
      </html>
    `;

    const { base64 } = await Print.printToFileAsync({
      html: htmlContent,
      base64: true, 
    });

    console.log('✅ PDF gerado com sucesso');
    return base64!;

  } catch (error) {
    console.error('❌ Erro ao gerar PDF:', error);
    throw error;
  }
}