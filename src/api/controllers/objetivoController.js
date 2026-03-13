import client from "../config/axiosClient.js"

export async function getObjetivo(req, res) {
    try {
        const userId = req.user?.id;
        if (!userId) {
            return res.status(401).json({ error: "Usuário não autenticado" });
        }

        const headers = { 'x-user-id': userId };
        const objetivos = await client.get(`/api/objetivos`, { headers });
        res.status(200).json(objetivos.data);

    } catch (error) {
        if (error.response?.status === 401) {
            return res.status(401).json({ error: "Não autenticado" });
        }
        res.status(500).json({ error: "Erro ao buscar objetivos" });
        console.log(error)
    }
}

export async function createObjetivo(req, res) {
    try {
        const userId = req.user?.id;
        if (!userId) {
            return res.status(401).json({ error: "Usuário não autenticado" });
        }

        const {
            tituloObj,
            valorAtual = 0,
            valorAlvo,
            dataTerminoObj,
        } = req.body;

        if (!tituloObj || valorAlvo == null) {
            return res.status(400).json({ error: "O objetivo deve ter um título e valor a ser alcançado" });
        }

        const headers = { 'x-user-id': userId };
        const response = await client.post('/api/objetivos', {
            tituloObj,
            valorAtual,
            valorAlvo,
            dataTerminoObj
        }, { headers });

        res.status(201).json(response.data);

    } catch (error) {
        console.log(error);
        if (error.response?.status === 401) {
            return res.status(401).json({ error: "Não autenticado" });
        }
        res.status(500).json({ error: "Erro ao criar objetivo" });
    }
}

export async function updateObjetivo(req, res) {
    try {
        const userId = req.user?.id;
        if (!userId) {
            return res.status(401).json({ error: "Usuário não autenticado" });
        }

        const { id } = req.params;
        const { tituloObj, valorAlvo, valorAtual } = req.body;

        const updates = {};
        if (tituloObj) updates.tituloObj = tituloObj;
        if (valorAlvo) updates.valorAlvo = valorAlvo;
        if (valorAtual) updates.valorAtual = valorAtual;

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Nenhum campo fornecido para atualização'
            });
        }

        const headers = { 'x-user-id': userId };
        const objetivoAtualizado = await client.patch(`/api/objetivos/${id}`, updates, { headers });

        if (!objetivoAtualizado) {
            return res.status(404).json({
                success: false,
                message: 'Objetivo não encontrado'
            });
        }

        res.status(200).json({
            success: true,
            data: objetivoAtualizado.data,
            message: 'Objetivo atualizado com sucesso'
        });

    } catch (error) {
        if (error.response?.status === 401) {
            return res.status(401).json({ error: "Não autenticado" });
        }
        console.error('Erro ao atualizar objetivo:', error);
        res.status(500).json({
            success: false,
            message: 'Erro interno do servidor ao atualizar objetivo'
        });
    }
}

export async function deleteObjetivo(req, res) {
    try {
        const userId = req.user?.id;
        if (!userId) {
            return res.status(401).json({ error: "Usuário não autenticado" });
        }

        const { id } = req.params;
        const headers = { 'x-user-id': userId };
        const objetivo = await client.delete(`/api/objetivos/${id}`, { headers });

        if (!objetivo) {
            return res.status(404).json({ error: "Objetivo não encontrado" });
        }

        res.json({ message: "Objetivo deletado" });

    } catch (error) {
        if (error.response?.status === 401) {
            return res.status(401).json({ error: "Não autenticado" });
        }
        console.error('Erro ao deletar objetivo:', error.response?.data);
        res.status(400).json({
            error: 'Erro ao deletar objetivo'
        });
    }
}