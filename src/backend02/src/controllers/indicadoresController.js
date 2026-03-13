import mongoose from "mongoose";
import { ModelService } from "../services/ModelService.js";
import { parseDateStart, parseDateEnd } from "../utils/dateUtils.js";

export const indicadores = async (req, res) => {
  try {
    const { userId } = req.params;
    if (!userId) return res.status(400).json({ error: "userId é obrigatório" });

    let userObjectId = null;
    if (mongoose.Types.ObjectId.isValid(userId)) {
      userObjectId = new mongoose.Types.ObjectId(userId);
    }

    const userFilter = {
      $or: [{ _idUsuario: userId }, ...(userObjectId ? [{ _idUsuario: userObjectId }] : [])],
    };

    const queryAno = parseInt(req.query.ano, 10);
    const queryMes = parseInt(req.query.mes, 10); 
    const now = new Date();
    const year = !isNaN(queryAno) ? queryAno : now.getUTCFullYear();
    const month = !isNaN(queryMes) ? queryMes - 1 : now.getUTCMonth(); 

    const startDate = parseDateStart(new Date(Date.UTC(year, month, 1)));
    const endDate = parseDateEnd(new Date(Date.UTC(year, month + 1, 0)));

    const Receita = await ModelService.getModel("Receita");
    const Despesa = await ModelService.getModel("Despesa");
    const Objetivos = await ModelService.getModel("Objetivos");
    const ContaBancaria = await ModelService.getModel("ContaBancaria");

    const receitas = await Receita.find({
      ...userFilter,
      dataReceita: { $gte: startDate, $lte: endDate }
    }).lean();

    const despesas = await Despesa.find({
      ...userFilter,
      status: "pendente",
      datadespesa: { $gte: startDate, $lte: endDate }
    }).lean();

    const objetivos = await Objetivos.find(userFilter).lean();
    const contas = await ContaBancaria.find(userFilter).lean();

    const totalReceitas = receitas.reduce((acc, r) => acc + (Number(r.valorReceita) || 0), 0);
    const totalDespesas = despesas.reduce((acc, d) => acc + (Number(d.valordespesa) || 0), 0);
    const objetivosCadastrados = objetivos.length;
    const totalInvestido = contas.reduce((acc, c) => acc + (Number(c.saldo) || 0), 0);

    const objetivosAlcancados = objetivos
      .filter(o => o.objAlcancado)
      .reduce((acc, o) => acc + (Number(o.valorAtual) || 0), 0);

    const totalGeral = totalReceitas + totalInvestido + objetivosAlcancados - totalDespesas;

    return res.json({
      usuario: userId,
      periodo: {
        ano: year,
        mes: month + 1,
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString()
      },
      indicadores: {
        totalReceitas,
        totalDespesas,
        objetivosCadastrados,
        totalInvestido,
        totalGeral
      }
    });

  } catch (err) {
    console.error("Erro indicadoresDashboard:", err);
    return res.status(500).json({ error: "Erro ao buscar indicadores do dashboard" });
  }
};
