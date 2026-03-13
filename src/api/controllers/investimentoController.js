import client from '../config/axiosClient.js'; 

const InvestimentoController = {
  async create(req, res) {
    try {
      const response = await client.post('/api/investimentos', req.body);
      res.status(response.status).json(response.data);
    } catch (error) {
      const status = error.response?.status || 500;
      const data = error.response?.data || { error: "Erro no microserviço." };
      res.status(status).json(data);
    }
  },

  async index(req, res) {
    try {
      const userId = req.user?.id;

      if (!userId) {
        return res.status(401).json({ error: "Usuário não autenticado." });
      }

      const response = await client.get('/api/investimentos', {
        params: {
          _idUsuario: userId 
        }
      });
      
      res.status(response.status).json(response.data);
    } catch (error) {
      const status = error.response?.status || 500;
      const data = error.response?.data || { error: "Erro ao buscar investimentos no microserviço." };
      res.status(status).json(data);
    }
  },

  async show(req, res) {
    try {
      const { id } = req.params;
      const response = await client.get(`/api/investimentos/${id}`);
      res.status(response.status).json(response.data);
    } catch (error) {
      const status = error.response?.status || 500;
      const data = error.response?.data || { error: "Erro no microserviço." };
      res.status(status).json(data);
    }
  },

  async update(req, res) {
    try {
      const { id } = req.params;
      const response = await client.put(`/api/investimentos/${id}`, req.body);
      res.status(response.status).json(response.data);
    } catch (error) {
      const status = error.response?.status || 500;
      const data = error.response?.data || { error: "Erro no microserviço." };
      res.status(status).json(data);
    }
  },

  async destroy(req, res) {
    try {
      const { id } = req.params;
      const response = await client.delete(`/api/investimentos/${id}`);
      res.status(response.status).json(response.data);
    } catch (error) {
      const status = error.response?.status || 500;
      const data = error.response?.data || { error: "Erro no microserviço." };
      res.status(status).json(data);
    }
  },

  async resgatar(req, res) {
    try {
      const { id } = req.params;
      const response = await client.post(`/api/investimentos/${id}/resgatar`, req.body);
      res.status(response.status).json(response.data);
    } catch (error) {
      const status = error.response?.status || 500;
      const data = error.response?.data || { error: "Erro no microserviço." };
      res.status(status).json(data);
    }
  },
};

export default InvestimentoController;