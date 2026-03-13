import { useState } from "react";
import { Link } from "react-router-dom";
import { requestPasswordReset } from "../services/auth";
import SolupayLogo from "../assets/Logo.svg";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!email) return setError("Informe seu e-mail.");

    try {
      setLoading(true);
      
      // Agora usa o auth service real
      await requestPasswordReset({ email });
      setSent(true);
      
    } catch (err: unknown) {
      const e = err as Error;
      // Mesmo em caso de erro, mostramos a mensagem de sucesso por segurança
      // (não queremos revelar se um email existe ou não)
      setSent(true);
      console.error("Erro ao enviar recuperação de senha:", e);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-md bg-white rounded-lg shadow-md border px-8 py-10">
        <img src={SolupayLogo} alt="Solupay" className="w-60 mx-auto mb-6" />

        {!sent ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <h1 className="text-xl font-semibold text-center mb-2">
                Esqueceu a senha
              </h1>
              <p className="text-sm text-gray-600 text-center">
                Informe seu e-mail e enviaremos um link para redefinição.
              </p>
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
              {loading ? "Enviando..." : "Enviar link"}
            </button>

            <div className="text-center text-sm text-gray-600">
              Lembrou a senha?{" "}
              <Link to="/login" className="text-blue-600 hover:underline">
                Voltar ao login
              </Link>
            </div>
          </form>
        ) : (
          <div className="space-y-4">
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">📬</span>
              </div>
              <h2 className="text-center text-lg font-semibold text-gray-800">
                Verifique seu e-mail
              </h2>
            </div>
            
            <p className="text-center text-gray-600 text-sm">
              Se existir uma conta com <strong className="text-gray-800">{email}</strong>, 
              enviamos um link para redefinir sua senha.
            </p>
            
            <p className="text-center text-xs text-gray-500">
              O link expira em 1 hora. Não recebeu? Verifique sua pasta de spam.
            </p>

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => {
                  setSent(false);
                  setEmail("");
                }}
                className="flex-1 py-2 rounded-md border border-gray-300 text-gray-700 font-medium hover:bg-gray-50 transition-colors"
              >
                Enviar novamente
              </button>
              
              <Link
                to="/login"
                className="flex-1 text-center py-2 rounded-md text-white font-semibold bg-[#071E31] hover:bg-[#0b2a45] transition-colors"
              >
                Voltar ao login
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}