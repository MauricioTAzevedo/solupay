import { useState } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { login } from "../services/auth";
import SolupayLogo from "../assets/Logo.svg";

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const fromPath: string =
    ((location.state as { from?: { pathname?: string } })?.from?.pathname) ?? "/";

  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!email) return setError("Preencha o email.");
    if (!senha) return setError("Preencha a senha.");

    try {
      setLoading(true);
      
      const res = await login({ email, senha });
      if (res.token) localStorage.setItem("token", res.token);
      navigate(fromPath, { replace: true });
    } catch (err: unknown) {
      const e = err as Error;
      setError(e?.message ?? "Erro ao efetuar login");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
    
      <div className="w-full max-w-md sm:max-w-lg bg-white rounded-xl shadow-md border border-black/5 px-8 py-12">
       
        <img src={SolupayLogo} alt="Solupay" className="w-60 mx-auto mb-8" />

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              E-mail:
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-300"
              placeholder="seu@email.com"
              autoComplete="email"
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
                onChange={(e) => setSenha(e.target.value)}
                className="w-full border rounded-md px-3 py-2 pr-10 focus:outline-none focus:ring-2  focus:ring-blue-300"
                placeholder="Sua senha"
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500"
                aria-label={showPass ? "Ocultar senha" : "Mostrar senha"}
              >
                {showPass ? "🙈" : "👁️"}
              </button>
            </div>
            <div className="text-xs text-right mt-1">
              <Link to="/forgot" className="text-blue-600 hover:underline">
                Esqueceu a Senha?
              </Link>
            </div>
          </div>

          {error && (
            <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md p-3">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3 rounded-md text-white font-semibold ${
              loading
                ? "bg-emerald-300 cursor-not-allowed"
                : "bg-[#071E31] hover:bg-[#0a2a42]"
            } transition-colors`}
          >
            {loading ? "Entrando..." : "Conecte-se"}
          </button>

          <div className="text-center text-sm text-gray-600">
            Não possui uma conta?{" "}
            <Link to="/register" className="text-blue-600 hover:underline">
              Cadastre-se
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
