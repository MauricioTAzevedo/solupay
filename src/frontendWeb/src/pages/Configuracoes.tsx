import { Search, LogOut, FileText } from "lucide-react";
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthUser } from '../hooks/useAuthUser';
import { ModalRelatorios } from '../components/GerarRelatorio';

interface ConfiguracoesProps {
    username?: string;
    onLogout?: () => void;
}

export function Configuracoes({ username, onLogout }: ConfiguracoesProps) {
    const navigate = useNavigate();
    const [isLoggingOut, setIsLoggingOut] = useState(false);
    const [isGerarRelatorio, setIsGerarRelatorio] = useState(false);

    const { user, userName, logout: authLogout, loading } = useAuthUser();

    const displayName = username || userName || user?.nome || user?.email || "Usuário";
    const userId = user?._id || user?._id || ""; // compatível com ambos os formatos

    const handleLogout = async () => {
        if (isLoggingOut) return;
        setIsLoggingOut(true);

        try {
            await authLogout();
            onLogout?.();
            navigate('/login');
        } catch (error) {
            console.error('Erro durante logout:', error);
            navigate('/login');
        } finally {
            setIsLoggingOut(false);
        }
    };

    const handleLogoutClick = () => {
        if (window.confirm('Tem certeza que deseja sair?')) handleLogout();
    };

    if (loading) {
        return (
            <div className="p-8 flex justify-center items-center">
                <div className="text-lg">Carregando...</div>
            </div>
        );
    }

    return (
        <div className="p-8">
            <h1 className="text-2xl font-bold mb-6">Configurações</h1>

            <div className="flex-col items-center justify-center">
                <div className="flex flex-col items-center gap-6">
                    <div className="w-32 h-32 bg-gray-300 rounded-full overflow-hidden border-2 border-white">
                        <img
                            src="/fotouser.jpg"
                            alt="Foto do usuário"
                            className="w-full h-full object-cover"
                        />
                    </div>

                    <h1 className="text-3xl font-bold text-gray-900">{displayName}</h1>

                    <div className="flex flex-col items-center gap-4 w-full max-w-sm mx-auto mt-4">
                        <button className="flex w-100 items-center bg-white text-black px-4 py-3 rounded border active:scale-95 transition-transform">
                            <Search size={20} className="text-black" />
                            <span className="ml-4">Visualizar Dados</span>
                        </button>

                        <button className="flex w-100 items-center bg-white text-black px-4 py-3 rounded border active:scale-95 transition-transform">
                            <Search size={20} className="text-black" />
                            <span className="ml-4">Editar Dados</span>
                        </button>

                        <button onClick={() => setIsGerarRelatorio(true)} className="flex w-100 items-center bg-white text-black px-4 py-3 rounded border active:scale-95 transition-transform hover:bg-gray-50">
                            <FileText size={20} className="text-black" />
                            <span className="ml-4">Gerar Relatório</span>
                        </button>

                        <button className="flex w-100 items-center bg-white text-black px-4 py-3 rounded border active:scale-95 transition-transform">
                            <Search size={20} className="text-black" />
                            <span className="ml-4">Zerar Controle</span>
                        </button>

                        <button
                            onClick={handleLogoutClick}
                            disabled={isLoggingOut}
                            className="flex w-100 items-center bg-white border text-black px-4 py-3 rounded active:scale-95 transition-transform disabled:opacity-50 hover:bg-red-50 hover:border-red-200"
                        >
                            <LogOut size={20} className="text-red-600" />
                            <span className="ml-4 text-red-600 font-medium">
                                {isLoggingOut ? 'Saindo...' : 'Logout'}
                            </span>
                        </button>
                    </div>
                </div>
            </div>

            {/* GerarRelatorios integrado */}
            {userId && (
                <ModalRelatorios
                    isOpen={isGerarRelatorio}
                    onClose={() => setIsGerarRelatorio(false)}
                    userId={userId}
                />
            )}
        </div>
    );
}
