
import client from "../config/axiosClient.js"; //backend01

const SALT_ROUNDS = 10;

export async function getUsers(req, res) {
    try {
        const users = await client.get('/users');
        res.status(200).json(users.data);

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
        const user = await client.post('/users', {
            nome,
            email,
            senha: senhaCriptografada
        });

        // Remove a senha da resposta
        const { senha: _, ...userSemSenha } = user.data

        res.status(201).json(userSemSenha);
    } catch (error) {
        console.error("Erro ao criar usuário:", error.response?.data || error.message);

        res.status(error.response?.status || 400).json({ error: error.message });
    }
}
export async function updateUser(req, res) {
    try {
        const { id } = req.params;
        const { nome, email, senha } = req.body;

        // Monta objeto com os campos a atualizar
        const updates = {};
        if (nome) updates.nome = nome;
        if (email) updates.email = email;
        if (senha) {
            updates.senha = await bcrypt.hash(senha, SALT_ROUNDS);
        }
        if (Object.keys(updates).length === 0) {
            return res.status(400).json({ error: "Nenhum campo fornecido para atualização" });
        }


        const usuario = await client.patch(`/users/${id}`, updates);


        // Remove a senha da resposta
        const { senha: _, ...usuarioSemSenha } = usuario.data

        res.json(usuarioSemSenha);
    } catch (error) {
        console.error("Erro ao atualizar usuário:", error.response?.data || error.message);

        res.status(error.response?.status || 400).json({ error: error.message });
    }
}
export async function deleteUser(req, res) {
    try {
        const { id } = req.params
        const usuario = await client.delete(`/users/${id}`)

        res.json({ message: "Usuário deletado" });


    } catch (error) {
        console.error("Error ao deletar usuário", error.response?.data)
        res.status(error.response?.status || 400).json({ error: error.message })

    }
}

