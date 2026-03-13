import client from '../config/axiosClient.js'; 

const GrupoController = {
  async create(req, res) {
    try {
      const response = await client.post('/api/grupos', req.body);
      res.status(response.status).json(response.data);
    } catch (error) {
      res.status(error.response.status).json(error.response.data);
    }
  },

  async index(req, res) {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: "Usuário não autenticado." });
      }

      const response = await client.get('/api/grupos', {
        params: { userId: userId }
      });
      res.status(response.status).json(response.data);
    } catch (error) {
      res.status(error.response.status).json(error.response.data);
    }
  },

  async show(req, res) {
    try {
      const { id } = req.params;
      const response = await client.get(`/api/grupos/${id}`);
      res.status(response.status).json(response.data);
    } catch (error) {
      res.status(error.response.status).json(error.response.data);
    }
  },

  async update(req, res) {
    try {
      const { id } = req.params;
      const response = await client.put(`/api/grupos/${id}`, req.body);
      res.status(response.status).json(response.data);
    } catch (error) {
      res.status(error.response.status).json(error.response.data);
    }
  },

  async destroy(req, res) {
    try {
      const { id } = req.params;
      const response = await client.delete(`/api/grupos/${id}`);
      res.status(response.status).json(response.data);
    } catch (error) {
      res.status(error.response.status).json(error.response.data);
    }
  },
};

export default GrupoController;