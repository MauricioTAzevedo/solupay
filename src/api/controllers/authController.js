import User from "../../api/models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const SALT_ROUNDS = 10;

export const register = async (req, res) => {
  try {
    const { nome, email, senha } = req.body;
    if (!nome || !email || !senha) {
      return res.status(400).json({ error: "nome, email e senha são obrigatórios." });
    }

    const existente = await User.findOne({ email: email.toLowerCase() });
    if (existente) return res.status(409).json({ error: "Email já cadastrado." });

    const hash = await bcrypt.hash(senha, SALT_ROUNDS);
    const novo = await User.create({ nome, email: email.toLowerCase(), senha: hash });

    const { senha: _s, ...userSemSenha } = novo.toObject();
    res.status(201).json({ ok: true, user: userSemSenha });
  } catch (err) {
    console.error("Erro register:", err);
    res.status(500).json({ error: "Erro no servidor ao cadastrar usuário." });
  }
};

export const login = async (req, res) => {
  try {
    const { email, senha } = req.body;
    if (!email || !senha) {
      return res.status(400).json({ error: "email e senha são obrigatórios." });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      console.warn("⚠ Login falhou: usuário não encontrado:", email);
      return res.status(401).json({ error: "Credenciais inválidas." });
    }

    if (!user.senha || typeof user.senha !== "string") {
      console.error("❌ Campo senha inválido no banco para:", email);
      return res.status(500).json({ error: "Usuário com senha inválida no banco." });
    }

    let confere;
    try {
      confere = await bcrypt.compare(senha, user.senha);
    } catch (e) {
      console.error("❌ Erro no bcrypt.compare:", e);
      return res.status(500).json({ error: "Falha ao validar senha." });
    }

    if (!confere) {
      console.warn("⚠ Senha incorreta para:", email);
      return res.status(401).json({ error: "Credenciais inválidas." });
    }

    if (!process.env.JWT_SECRET) {
      console.error("❌ JWT_SECRET ausente no .env");
      return res.status(500).json({ error: "Configuração do token ausente." });
    }

    let token;
    try {
      const payload = { id: user._id, email: user.email, nome: user.nome };
      token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "7d" });
    } catch (e) {
      console.error("❌ Erro ao assinar JWT:", e);
      return res.status(500).json({ error: "Falha ao gerar token." });
    }

    const { senha: _s, ...userSemSenha } = user.toObject();
    return res.json({ ok: true, token, user: userSemSenha });

  } catch (err) {
    console.error("❌ Erro inesperado no login:", err);
    return res.status(500).json({ error: "Erro no servidor ao autenticar." });
  }
};

export const logout = (req, res) => {
  try {
    const auth = req.headers.authorization || req.headers.Authorization;

    if (!auth || !auth.startsWith("Bearer ")) {
      return res.status(400).json({
        ok: false,
        message: "Token não fornecido"
      });
    }

    const token = auth.split(" ")[1];

    console.log(`Logout solicitado para token: ${token.substring(0, 10)}...`);

    res.json({
      ok: true,
      message: "Logout realizado com sucesso"
    });

  } catch (error) {
    console.error("Erro no logout:", error);
    res.status(500).json({
      ok: false,
      message: "Erro interno do servidor durante logout"
    });
  }
};