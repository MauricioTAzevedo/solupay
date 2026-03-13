import Usuario from "../models/Usuários.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "troque_essa_chave_para_producao";
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "8h";

export async function loginUser(req, res) {
  try {
    const { email, senha } = req.body;

    if (!email || !senha) {
      return res.status(400).json({ error: "Email e senha são obrigatórios" });
    }

    // Busca usuário por email (case-insensitive)
    const usuario = await Usuario.findOne({ email: email.toLowerCase().trim() });
    if (!usuario) { 
      return res.status(401).json({ error: "Credenciais inválidas" });
    }

    // Verifica se usuário está ativo
    if (typeof usuario.isActive !== "undefined" && !usuario.isActive) {
      return res.status(403).json({ error: "Conta inativa. Contate o administrador." });
    }

    // Determinar o campo de hash (compatibilidade com diferentes nomes)
    const hash = usuario.passwordHash || usuario.senha || usuario.password || usuario._passwordHash;
    if (!hash) {
      return res.status(500).json({ error: "Usuário sem senha configurada" });
    }

    // Comparar senha
    const senhaValida = await bcrypt.compare(senha, String(hash));
    if (!senhaValida) {
      return res.status(401).json({ error: "Credenciais inválidas" });
    }

    // Atualizar lastLogin
    usuario.lastLogin = new Date();
    await usuario.save();

   
    const token = jwt.sign(
      { id: usuario._id.toString(), role: usuario.role || "user" },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

 
    const usuarioObj = usuario.toObject ? usuario.toObject() : { ...usuario };
    delete usuarioObj.passwordHash;
    delete usuarioObj.senha;
    delete usuarioObj.password;
    delete usuarioObj._passwordHash;
    delete usuarioObj.__v;

    return res.json({ token, user: usuarioObj });
  } catch (error) {
    console.error("Erro no login:", error);
    return res.status(500).json({ error: "Erro ao autenticar usuário" });
  }
}

