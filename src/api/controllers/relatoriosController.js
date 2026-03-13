import client02 from "../config/axiosClient02.js";

async function getRelatorioGeneric(req, res, endpointBackend) {
  try {
    const { userId } = req.params;
    const { startDate, endDate } = req.query;

    const query = [];
    if (startDate) query.push(`startDate=${encodeURIComponent(startDate)}`);
    if (endDate) query.push(`endDate=${encodeURIComponent(endDate)}`);
    const queryString = query.length ? `?${query.join("&")}` : "";

    const response = await client02.get(`api/relatorios/${endpointBackend}/${userId}${queryString}`);
    res.json(response.data);
  } catch (error) {
    console.error(`Erro getRelatorio ${endpointBackend}:`, error);
    res.status(500).json({
      message: `Erro ao buscar relatório ${endpointBackend}`,
      error: error.message
    });
  }
}

export const getRelatorioFluxoCaixa = (req, res) => getRelatorioGeneric(req, res, "fluxo-caixa");
export const getRelatorioProgressoObjetivos = (req, res) => getRelatorioGeneric(req, res, "progresso-objetivos");
export const getRelatorioPatrimonioLiquido = (req, res) => getRelatorioGeneric(req, res, "patrimonio-liquido");


