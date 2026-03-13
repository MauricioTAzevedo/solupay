import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "troque_essa_chave_para_producao";

const tokenBlacklist = new Set();

export function addToBlacklist(token) {
  tokenBlacklist.add(token);
  console.log(`Token adicionado à blacklist: ${token.substring(0, 10)}...`);
}

function ensureAuth(req, res, next) {
  try {
    const auth = req.headers.authorization || req.headers.Authorization;

    // header x-user-id (útil para testes sem token)
    const userId = req.headers["x-user-id"];
    if (userId) {
      req.user = { id: userId };
      return next();
    }
    // bença 🛐🙏
    // Authorization: Bearer token

    if (!auth || !auth.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Não autenticado" });
    }

    const token = auth.split(" ")[1];

    if (tokenBlacklist.has(token)) {
      console.log(`Token bloqueado na blacklist: ${token.substring(0, 10)}...`);
      return res.status(401).json({ error: "Token inválido - usuário fez logout" });
    }

    const payload = jwt.verify(token, JWT_SECRET);

    // payload pode conter id, email, nome dependendo de como você gerou o token
    req.user = { id: payload.id || payload._id, email: payload.email, nome: payload.nome };
    return next();
  } catch (err) {
    console.error("Auth middleware erro:", err && err.message);
    return res.status(401).json({ error: "Token inválido ou expirado" });
  }
}

export default ensureAuth;