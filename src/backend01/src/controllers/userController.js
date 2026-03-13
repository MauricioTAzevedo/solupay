import Usuario from "../models/User.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const SALT_ROUNDS = 10;

export async function getUsers(req, res) {
    try {
        const users = await Usuario.find();
        res.status(200).json(users);

    } catch (error) {
        res.status(500).json({ error: "Erro ao buscar usuários" });
    }
}

export async function createUser(req, res) {
    try {
        const { nome, email, senha } = req.body;

        if (!nome || !email || !senha) {
            return res.status(400).json({ error: "Todos os campos são obrigatórios" });
        }

        // Criptografa a senha antes de salvar
        const senhaCriptografada = await bcrypt.hash(senha, SALT_ROUNDS);

        // Cria o usuário já com a senha criptografada
        const user = await Usuario.create({
            nome,
            email,
            senha: senhaCriptografada
        });

        // Remove a senha da resposta
        const { senha: _, ...userSemSenha } = user.toObject();

        res.status(201).json(userSemSenha);
    } catch (error) {
        console.error("Erro ao criar usuário:", error);
        res.status(400).json({ error: error.message });
    }
}
export async function updateUser(req, res) {
    try {
        const { id } = req.params;
        const { nome, email, senha } = req.body || {}; //*****Atenção: objeto vazio. Nenhum campo será atualizado se não houver mudança*****

        // Monta objeto com os campos a atualizar
        const updates = {};
        if (nome) updates.nome = nome;
        if (email) updates.email = email;
        if (senha) {
            updates.senha = await bcrypt.hash(senha, SALT_ROUNDS);
        }

        const usuario = await Usuario.findByIdAndUpdate(
            id,
            updates,
            { new: true, runValidators: true }
        );

        if (!usuario) {
            return res.status(404).json({ error: "Usuário não encontrado" });
        }

        // Remove a senha da resposta
        const { senha: _, ...usuarioSemSenha } = usuario.toObject();

        res.json(usuarioSemSenha);
    } catch (error) {
        console.error("Erro ao atualizar usuário:", error);
        res.status(400).json({ error: error.message });
    }
}
export async function deleteUser(req, res) {
    try {
        const { id } = req.params
        const usuario = await Usuario.findByIdAndDelete(id)
        if (!usuario) {
            return res.status(404).json({ error: "Usuário não encontrado" })
        }
        res.json({ message: "Usuário deletado" })

    } catch (error) {
        console.error("Error ao deletar usuário", error)
        res.status(400).json({ error: error.message })

    }
}

export async function getMe(req, res) {
    try {
        const auth = req.headers.authorization;
        if (!auth || !auth.startsWith("Bearer ")) {
            return res.status(401).json({ error: "Token não fornecido" });
        }

        const token = auth.split(" ")[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const user = await Usuario.findById(decoded.id).select("-senha");
        if (!user) return res.status(404).json({ error: "Usuário não encontrado" });

        res.json(user);
    } catch (err) {
        console.error("Erro getMe:", err);
        res.status(500).json({ error: "Erro ao buscar dados do usuário" });
    }
}