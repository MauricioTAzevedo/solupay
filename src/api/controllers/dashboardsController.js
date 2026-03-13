import client02 from "../config/axiosClient02.js";

async function getDashboardGeneric(req, res, endpointBackend) {
  try {
    const { userId } = req.params;
    const query = [];

    for (const key in req.query) {
      if (req.query[key] !== undefined) {
        query.push(`${encodeURIComponent(key)}=${encodeURIComponent(req.query[key])}`);
      }
    }
    const queryString = query.length ? `?${query.join("&")}` : "";

    const response = await client02.get(`api/dashboards/${endpointBackend}/${userId}${queryString}`);
    res.json(response.data);
  } catch (error) {
    console.error(`Erro getDashboard ${endpointBackend}:`, error);
    res.status(500).json({
      message: `Erro ao buscar dashboard ${endpointBackend}`,
      error: error.message
    });
  }
}

// Funções específicas
export const getDespesasCategoria = (req, res) => getDashboardGeneric(req, res, "despesasCategoria");
export const getEconomiaMensal = (req, res) => getDashboardGeneric(req, res, "economiaMensal");
export const getEvolucaoDespesas = (req, res) => getDashboardGeneric(req, res, "evolucaoDespesas");
export const getContasPorSaldo = (req, res) => getDashboardGeneric(req, res, "contasSaldo");
