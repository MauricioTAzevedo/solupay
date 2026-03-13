import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { register } from "../services/auth";
import SolupayLogo from "../assets/Logo.svg";

export default function RegisterPage() {
  const navigate = useNavigate();
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState(""); 
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!nome.trim()) return setError("Preencha o nome.");
    if (!email) return setError("Preencha o email.");
    if (senha.length < 4)
      return setError("Senha deve ter ao menos 4 caracteres.");
    if (senha !== confirmPassword)
      return setError("As senhas não coincidem.");

    try {
      setLoading(true);
      
      
      const res = await register({ 
        nome, 
        email, 
        senha, 
        confirmPassword 
      });
      
      console.log("Cadastro bem-sucedido:", res.user);
      
      alert("Cadastro realizado com sucesso! Faça login para continuar.");
      navigate("/login");
      
    } catch (err: unknown) {
      const e = err as Error;
      setError(e?.message ?? "Erro ao cadastrar");
      console.error("Erro no cadastro:", e);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-md bg-white rounded-lg shadow-md border px-8 py-10">
        <img src={SolupayLogo} alt="Solupay" className="w-60 mx-auto mb-6" />

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nome:
            </label>
            <input
              type="text"
              value={nome}
              onChange={(ev) => setNome(ev.target.value)}
              className="w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-300"
              placeholder="Seu nome"
              autoComplete="name"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              E-mail:
            </label>
            <input
              type="email"
              value={email}
              onChange={(ev) => setEmail(ev.target.value)}
              className="w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-300"
              placeholder="seu@email.com"
              autoComplete="email"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Senha:
            </label>
            <div className="relative">
              <input
                type={showPass ? "text" : "password"}
                value={senha} 
                onChange={(ev) => setSenha(ev.target.value)} 
                className="w-full border rounded-md px-3 py-2 pr-10 focus:outline-none focus:ring-2 focus:ring-blue-300"
                placeholder="Senha"
                autoComplete="new-password"
                required
              />
              <button
                type="button"
                onClick={() => setShowPass((s) => !s)}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 select-none"
                aria-label={showPass ? "Ocultar senha" : "Mostrar senha"}
                title={showPass ? "Ocultar senha" : "Mostrar senha"}
              >
                {showPass ? "🙈" : "👁️"}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Confirme a senha:
            </label>
            <input
              type={showPass ? "text" : "password"}
              value={confirmPassword}
              onChange={(ev) => setConfirmPassword(ev.target.value)}
              className="w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-300"
              placeholder="Confirme a senha"
              autoComplete="new-password"
              required
            />
          </div>

          {error && (
            <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md p-3">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3 rounded-md text-white font-semibold select-none cursor-pointer transition-colors
              ${loading ? "bg-emerald-300" : "bg-[#071E31] hover:bg-[#0b2a45]"}
              disabled:opacity-60 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300`}
          >
            {loading ? "Cadastrando..." : "Cadastrar"}
          </button>

          <div className="text-center text-sm text-gray-600">
            Já tem conta?{" "}
            <Link to="/login" className="text-blue-600 hover:underline">
              Entrar
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}