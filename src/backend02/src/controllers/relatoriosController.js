import mongoose from "mongoose";
import { ModelService } from "../services/ModelService.js";
import { parseDateStart, parseDateEnd } from "../utils/dateUtils.js";

export const relatorioFluxoCaixa = async (req, res) => {
  try {
    const { userId } = req.params;
    if (!userId) return res.status(400).json({ error: "userId é obrigatório" });

    let userObjectId;
    try {
      userObjectId = new mongoose.Types.ObjectId(userId);
    } catch (e) {
      return res.status(400).json({ error: "userId inválido" });
    }

    const startDate = parseDateStart(req.query.startDate) || new Date("2025-01-01T00:00:00.000Z");
    const endDate = parseDateEnd(req.query.endDate) || new Date("2025-12-31T23:59:59.999Z");

    const Receita = await ModelService.getModel("Receita");
    const Despesa = await ModelService.getModel("Despesa");
    const Transacao = await ModelService.getModel("Transacao");
    const Investimento = await ModelService.getModel("Investimento");

    const receitas = await Receita.find({
      _idUsuario: userObjectId,
      dataReceita: { $gte: startDate, $lte: endDate }
    }).lean();

    const despesas = await Despesa.find({
      _idUsuario: userObjectId,
      datadespesa: { $gte: startDate, $lte: endDate }
    }).lean();

    const transacoes = await Transacao.find({
      _idUsuario: userObjectId,
      _dataTransacao: { $gte: startDate, $lte: endDate }
    }).lean();

    const investimentos = await Investimento.find({
      _idUsuario: userObjectId,
      _dataInicio: { $gte: startDate, $lte: endDate }
    }).lean();

    const totalReceitas = receitas.reduce((acc, r) => acc + (Number(r.valorReceita) || 0), 0);
    const totalDespesas = despesas.reduce((acc, d) => acc + (Number(d.valordespesa) || 0), 0);
    const totalInvestimentos = investimentos.reduce((acc, i) => acc + (Number(i._valor) || 0), 0);

    const entradasTransacao = transacoes
      .filter(t => t._tipo === "RECEITA")
      .reduce((acc, t) => acc + (Number(t._valorTransacao) || 0), 0);
    const saidasTransacao = transacoes
      .filter(t => t._tipo === "DESPESA")
      .reduce((acc, t) => acc + (Number(t._valorTransacao) || 0), 0);

    const totalEntradas = totalReceitas + entradasTransacao;
    const totalSaidas = totalDespesas + saidasTransacao + totalInvestimentos;

    const saldoLiquido = totalEntradas - totalSaidas;
    const totalMovimentado = totalEntradas + totalSaidas;

    const saldoPorConta = {};
    transacoes.forEach(t => {
      if (t._tipo === "TRANSFERENCIA") return; 
      const conta = t._idContaBancaria?.toString() || "Desconhecida";
      const valor = Number(t._valorTransacao) || 0;
      saldoPorConta[conta] = saldoPorConta[conta] || { entradas: 0, saidas: 0 };
      if (t._tipo === "RECEITA") saldoPorConta[conta].entradas += valor;
      if (t._tipo === "DESPESA") saldoPorConta[conta].saidas += valor;
    });

    let status = "Neutro";
    if (saldoLiquido > 0) status = "Positivo";
    if (saldoLiquido < 0) status = "Negativo";

    return res.json({
      usuario: userId.toString(),
      periodo: {
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString()
      },
      totais: {
        entradas: totalEntradas,
        saidas: totalSaidas,
        movimentado: totalMovimentado,
        saldoLiquido
      },
      componentes: {
        receitas: totalReceitas,
        despesas: totalDespesas,
        transacoes: {
          entradas: entradasTransacao,
          saidas: saidasTransacao
        },
        investimentos: totalInvestimentos
      },
      porContaBancaria: saldoPorConta,
      status
    });

  } catch (err) {
    console.error("Erro relatorioFluxoCaixa:", err);
    return res.status(500).json({ error: "Erro ao gerar relatório de fluxo de caixa" });
  }
};

export const relatorioProgressoObjetivos = async (req, res) => {
  try {
    const { userId } = req.params;
    if (!userId) return res.status(400).json({ error: "userId é obrigatório" });

    const startDate = parseDateStart(req.query.startDate) || new Date("2025-01-01T00:00:00.000Z");
    const endDate = parseDateEnd(req.query.endDate) || new Date("2025-12-31T23:59:59.999Z");

    const Objetivo = await ModelService.getModel("Objetivos");
    const Transacao = await ModelService.getModel("Transacao");

    let userObjectId = null;
    if (mongoose.Types.ObjectId.isValid(userId)) {
      userObjectId = new mongoose.Types.ObjectId(userId);
    }

    const objetivos = await Objetivo.find({
      $or: [
        { _idUsuario: userId }, 
        ...(userObjectId ? [{ _idUsuario: userObjectId }] : []) 
      ]
    }).lean();

    if (!objetivos.length) {
      return res.json({
        usuario: userId,
        mensagem: "Nenhum objetivo encontrado para este usuário.",
        objetivos: [],
      });
    }

    const relatorio = await Promise.all(
      objetivos.map(async (obj) => {
        const contribs = await Transacao.find({
          _idUsuario: userId,
          _dataTransacao: { $gte: startDate, $lte: endDate },
          _categoria: obj._id, 
        }).lean();

        const totalContribuicoes = contribs.reduce((acc, t) => acc + (Number(t._valorTransacao) || 0), 0);

        const meta = Number(obj.valorAlvo) || 0;
        const acumulado = Number(obj.valorAtual) || 0;
        const totalAtual = acumulado + totalContribuicoes;
        const percentual = meta > 0 ? ((totalAtual / meta) * 100).toFixed(2) : 0;

        const dataInicio = new Date(obj.criadoEm);
        const dataTermino = obj.dataTerminoObj ? new Date(obj.dataTerminoObj) : null;
        const hoje = new Date();

        const mesesTotais =
          dataTermino && dataInicio
            ? Math.max(1, (dataTermino - dataInicio) / (1000 * 60 * 60 * 24 * 30))
            : null;
        const mesesRestantes =
          dataTermino && hoje < dataTermino
            ? Math.max(0, (dataTermino - hoje) / (1000 * 60 * 60 * 24 * 30))
            : 0;

        const aporteMedioMensal = mesesTotais ? totalAtual / mesesTotais : totalAtual;
        const aporteSugerido =
          mesesRestantes > 0 ? (meta - totalAtual) / mesesRestantes : meta - totalAtual;

        let status = "Em andamento";
        if (percentual >= 100) status = "Concluído";
        else if (mesesRestantes < 1 && percentual < 100) status = "Atrasado";
        else if (percentual < 50 && mesesRestantes < 3) status = "Em risco";

        return {
          idObjetivo: obj._id.toString(),
          titulo: obj.tituloObj,
          meta,
          acumulado: totalAtual,
          percentualConcluido: Number(percentual),
          dataInicio: obj.criadoEm,
          dataTermino: obj.dataTerminoObj,
          mesesRestantes: Math.round(mesesRestantes),
          aporteMensalMedio: Number(aporteMedioMensal.toFixed(2)),
          aporteSugeridoMensal: Number(aporteSugerido.toFixed(2)),
          status,
          historicoContribuicoes: contribs.map((c) => ({
            data: c._dataTransacao,
            valor: Number(c._valorTransacao),
            tipo: c._tipo,
          })),
        };
      })
    );

    const totalMetas = relatorio.reduce((acc, o) => acc + o.meta, 0);
    const totalAcumulado = relatorio.reduce((acc, o) => acc + o.acumulado, 0);
    const percentualMedioConclusao =
      relatorio.length > 0 ? relatorio.reduce((acc, o) => acc + o.percentualConcluido, 0) / relatorio.length : 0;

    let statusGeral = "Saudável";
    if (percentualMedioConclusao < 50) statusGeral = "Em risco";
    if (relatorio.every((o) => o.percentualConcluido >= 100)) statusGeral = "Concluído";

    return res.json({
      usuario: userId,
      periodo: {
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
      },
      resumoGeral: {
        quantidadeObjetivos: relatorio.length,
        totalMetas,
        totalAcumulado,
        percentualMedioConclusao: Number(percentualMedioConclusao.toFixed(2)),
      },
      objetivos: relatorio,
      status: statusGeral,
    });
  } catch (err) {
    console.error("Erro relatorioProgressoObjetivos:", err);
    return res.status(500).json({
      error: "Erro ao gerar relatório de progresso dos objetivos",
      detalhes: err.message
    });
  }
};

export const relatorioPatrimonioLiquido = async (req, res) => {
  try {
    const { userId } = req.params;
    if (!userId) return res.status(400).json({ error: "userId é obrigatório" });

    let userObjectId = null;
    if (mongoose.Types.ObjectId.isValid(userId)) {
      userObjectId = new mongoose.Types.ObjectId(userId);
    }

    const userFilter = {
      $or: [
        { _idUsuario: userId },
        ...(userObjectId ? [{ _idUsuario: userObjectId }] : []),
      ],
    };

    const startDate = parseDateStart(req.query.startDate) || new Date("2025-01-01T00:00:00.000Z");
    const endDate = parseDateEnd(req.query.endDate) || new Date("2025-12-31T23:59:59.999Z");

    const Conta = await ModelService.getModel("ContaBancaria");
    const Investimento = await ModelService.getModel("Investimento");
    const Objetivo = await ModelService.getModel("Objetivos");
    const Despesa = await ModelService.getModel("Despesa");

    const contas = await Conta.find(userFilter).lean();
    const investimentos = await Investimento.find({
      ...userFilter,
      _dataInicio: { $lte: endDate },
    }).lean();
    const objetivosAlcancados = await Objetivo.find({
      ...userFilter,
      objAlcancado: true,
      dataTerminoObj: { $lte: endDate },
    }).lean();
    const despesasPendentes = await Despesa.find({
      ...userFilter,
      status: "pendente",
      datadespesa: { $gte: startDate, $lte: endDate },
    }).lean();

    const totalContas = contas.reduce((acc, c) => acc + (c.saldo ? Number(c.saldo) : 0), 0);
    const totalInvestimentos = investimentos.reduce((acc, i) => acc + (i._valor ? Number(i._valor) : 0), 0);
    const totalObjetivos = objetivosAlcancados.reduce((acc, o) => acc + (o.valorAtual ? Number(o.valorAtual) : 0), 0);
    const totalDespesas = despesasPendentes.reduce((acc, d) => acc + (d.valordespesa ? Number(d.valordespesa) : 0), 0);

    const patrimonioTotal = totalContas + totalInvestimentos + totalObjetivos - totalDespesas;

    const distribuicao = {
      contas: totalContas,
      investimentos: totalInvestimentos,
      objetivosAlcancados: totalObjetivos,
      despesasPendentes: totalDespesas,
    };

    const percentual = {
      liquidez: ((totalContas / patrimonioTotal) * 100).toFixed(2),
      investimentos: ((totalInvestimentos / patrimonioTotal) * 100).toFixed(2),
      objetivos: ((totalObjetivos / patrimonioTotal) * 100).toFixed(2),
      despesas: ((-totalDespesas / patrimonioTotal) * 100).toFixed(2),
    };

    const meses = [];
    const current = new Date(startDate.getFullYear(), startDate.getMonth(), 1);
    const endMonth = new Date(endDate.getFullYear(), endDate.getMonth(), 1);

    while (current <= endMonth) {
      const monthStart = new Date(current);
      const monthEnd = new Date(current.getFullYear(), current.getMonth() + 1, 0, 23, 59, 59, 999);

      const contasMes = contas
        .filter(c => c.updatedAt && c.updatedAt >= monthStart && c.updatedAt <= monthEnd)
        .reduce((acc, c) => acc + (c.saldo ? Number(c.saldo) : 0), 0);

      const investimentosMes = investimentos
        .filter(i => i._dataInicio && i._dataInicio <= monthEnd)
        .reduce((acc, i) => acc + (i._valor ? Number(i._valor) : 0), 0);

      const objetivosMes = objetivosAlcancados
        .filter(o => o.dataTerminoObj && o.dataTerminoObj <= monthEnd)
        .reduce((acc, o) => acc + (o.valorAtual ? Number(o.valorAtual) : 0), 0);

      const despesasMes = despesasPendentes
        .filter(d => d.datadespesa && d.datadespesa >= monthStart && d.datadespesa <= monthEnd)
        .reduce((acc, d) => acc + (d.valordespesa ? Number(d.valordespesa) : 0), 0);

      meses.push({
        mes: `${current.getFullYear()}-${String(current.getMonth() + 1).padStart(2, "0")}`,
        contas: contasMes,
        investimentos: investimentosMes,
        objetivos: objetivosMes,
        despesas: despesasMes,
        patrimonio: contasMes + investimentosMes + objetivosMes - despesasMes,
      });

      current.setMonth(current.getMonth() + 1);
    }

    return res.json({
      usuario: userId.toString(),
      periodo: {
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
      },
      patrimonioTotal,
      distribuicao,
      percentual,
      evolucaoMeses: meses,
    });
  } catch (err) {
    console.error("Erro relatorioPatrimonioLiquido:", err);
    return res.status(500).json({ error: "Erro ao gerar relatório de patrimônio líquido" });
  }
};