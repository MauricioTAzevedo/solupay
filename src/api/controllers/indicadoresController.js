import client02 from "../config/axiosClient02.js";

async function getIndicadoresGeneric(req, res) {
  try {
    const { userId } = req.params;
    const query = [];

    for (const key in req.query) {
      if (req.query[key] !== undefined) {
        query.push(`${encodeURIComponent(key)}=${encodeURIComponent(req.query[key])}`);
      }
    }
    const queryString = query.length ? `?${query.join("&")}` : "";

    const response = await client02.get(`api/indicadores/${userId}${queryString}`);
    res.json(response.data);
  } catch (error) {
    console.error("Erro getIndicadores:", error);
    res.status(500).json({
      message: "Erro ao buscar indicadores do dashboard",
      error: error.message
    });
  }
}

export const getIndicadores = (req, res) => getIndicadoresGeneric(req, res);
