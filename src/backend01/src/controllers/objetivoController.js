import Objetivo from "../models/Objetivo.js";

export async function getObjetivo(req, res) {
    try {
        const userId = req.headers['x-user-id'];
        const objetivos = await Objetivo.find({ _idUsuario: userId }).populate("_idUsuario", "nome email").exec();
        res.status(200).json(objetivos);
    } catch (error) {
        res.status(500).json({ error: "Erro ao buscar objetivos" });
        console.log(error)
    }
}

export async function createObjetivo(req, res) {
    try {
        const userId = req.headers['x-user-id'];

        const {
            tituloObj,
            valorAtual = 0,
            valorAlvo,
            dataTerminoObj,
        } = req.body;

        if (!tituloObj || valorAlvo == null) {
            return res.status(400).json({ error: "O objetivo deve ter um título e valor a ser alcançado" });
        }

        const objetivo = await Objetivo.create({
            _idUsuario: userId,
            tituloObj,
            valorAtual,
            valorAlvo,
            dataTerminoObj,
            objAlcancado: valorAtual >= valorAlvo
        });

        res.status(201).json({ objetivo });
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: "Erro ao criar objetivo" });
    }
}

export async function updateObjetivo(req, res) {
    try {
        const userId = req.headers['x-user-id'];
        const { id } = req.params;
        const { tituloObj, valorAlvo, valorAtual } = req.body;

        const objetivoExistente = await Objetivo.findOne({ _id: id, _idUsuario: userId });
        if (!objetivoExistente) {
            return res.status(404).json({
                success: false,
                message: 'Objetivo não encontrado ou não pertence ao usuário'
            });
        }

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

        const objetivoAtualizado = await Objetivo.findByIdAndUpdate(
            id,
            updates,
            { new: true, runValidators: true }
        );

        res.status(200).json({
            success: true,
            data: objetivoAtualizado,
            message: 'Objetivo atualizado com sucesso'
        });

    } catch (error) {
        console.error('Erro ao atualizar objetivo:', error);
        res.status(500).json({
            success: false,
            message: 'Erro interno do servidor ao atualizar objetivo'
        });
    }
}

export async function deleteObjetivo(req, res) {
    try {
        const userId = req.headers['x-user-id'];
        const { id } = req.params;

        const objetivo = await Objetivo.findOne({ _id: id, _idUsuario: userId });
        if (!objetivo) {
            return res.status(404).json({ error: "Objetivo não encontrado ou não pertence ao usuário" });
        }

        await Objetivo.findByIdAndDelete(id);
        res.json({ message: "Objetivo deletado com sucesso" });
    } catch (error) {
        console.error('Erro ao deletar objetivo:', error);
        res.status(400).json({
            error: 'Erro ao deletar objetivo'
        });
    }
}