import React, { useState, useEffect } from 'react';
import { objetivoApi, type Objetivo } from '../services/objetivo';

const Objetivos: React.FC = () => {
    const [objetivos, setObjetivos] = useState<Objetivo[]>([]);
    const [loading, setLoading] = useState(true);
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const [error, setError] = useState<string | null>(null);
    const [showForm, setShowForm] = useState(false);
    const [novoObjetivo, setNovoObjetivo] = useState({
        tituloObj: '',
        valorAlvo: '',
        dataTerminoObj: '',
        valorAtual: '0'
    });

    useEffect(() => {
        carregarObjetivos();
    }, []);

    const carregarObjetivos = async () => {
        try {
            setLoading(true);
            const dados = await objetivoApi.getObjetivos();
            setObjetivos(dados);
            setError(null);
        } catch (err) {
            console.error('Erro ao carregar objetivos:', err);
            setObjetivos([]);
        } finally {
            setLoading(false);
        }
    };

    const handleCriarObjetivo = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await objetivoApi.createObjetivo({
                tituloObj: novoObjetivo.tituloObj,
                valorAlvo: parseFloat(novoObjetivo.valorAlvo),
                valorAtual: parseFloat(novoObjetivo.valorAtual),
                dataTerminoObj: novoObjetivo.dataTerminoObj || undefined,
                objAlcancado: false
            });

            setNovoObjetivo({
                tituloObj: '',
                valorAlvo: '',
                dataTerminoObj: '',
                valorAtual: '0'
            });
            setShowForm(false);
            carregarObjetivos(); // Recarrega a lista
        } catch (err) {
            alert('Erro ao criar objetivo');
            console.error('Erro:', err);
        }
    };

    // Calcular progresso
    const calcularProgresso = (valorAtual: number, valorAlvo: number) => {
        return Math.min(Math.round((valorAtual / valorAlvo) * 100), 100);
    };

    // Formatadores
    const formatarData = (dataString?: string) => {
        if (!dataString) return 'Sem data definida';
        const data = new Date(dataString);
        return data.toLocaleDateString('pt-BR');
    };

    const formatarMoeda = (valor: number) => {
        return valor.toLocaleString('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        });
    };

    // Handler para adicionar valor
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const handleAdicionarValor = async (objetivoId: string, valorAtual: number) => {
        try {
            const valor = parseFloat(prompt('Digite o valor a ser adicionado:') || '0');
            if (valor > 0) {
                await objetivoApi.adicionarValor(objetivoId, valor);
                carregarObjetivos(); // Recarregar lista
            }
        } catch (err) {
            alert('Erro ao adicionar valor');
            console.error('Erro:', err);
        }
    };

    if (loading) {
        return (
            <div className="p-6">
                <div className="animate-pulse">
                    <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[...Array(3)].map((_, i) => (
                            <div key={i} className="bg-white rounded-lg shadow-md p-6">
                                <div className="h-6 bg-gray-200 rounded mb-4"></div>
                                <div className="h-4 bg-gray-200 rounded mb-2"></div>
                                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    const objetivosAlcancados = objetivos.filter(obj => obj.objAlcancado).length;
    const objetivosTotais = objetivos.length;
    const proximoObjetivo = objetivos.find(obj => !obj.objAlcancado);

    return (
        <div className="p-6">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-800 mb-2">Objetivos</h1>
                <p className="text-gray-600">Acompanhe seus objetivos financeiros</p>
            </div>

            {/* Cards de Resumo - Sempre visíveis */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div className="bg-white rounded-lg shadow-md p-6">
                    <h3 className="text-lg font-semibold text-gray-700 mb-2">Resumo de Objetivos</h3>
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-2xl font-bold text-gray-800">{objetivosTotais}</p>
                            <p className="text-gray-600">Objetivos</p>
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-green-600">{objetivosAlcancados}</p>
                            <p className="text-gray-600">Concluídos</p>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-lg shadow-md p-6">
                    <h3 className="text-lg font-semibold text-gray-700 mb-2">Próximo Objetivo</h3>
                    {proximoObjetivo ? (
                        <>
                            <p className="text-xl font-bold text-gray-800">{proximoObjetivo.tituloObj}</p>
                            <p className="text-gray-600">
                                {formatarMoeda(proximoObjetivo.valorAtual)} / {formatarMoeda(proximoObjetivo.valorAlvo)}
                            </p>
                        </>
                    ) : (
                        <div>
                            <p className="text-gray-600 mb-2">Nenhum objetivo em andamento</p>
                            <p className="text-sm text-gray-500">Crie seu primeiro objetivo para começar!</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Formulário para criar novo objetivo */}
            {showForm && (
                <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                    <h3 className="text-xl font-bold text-gray-800 mb-4">Criar Novo Objetivo</h3>
                    <form onSubmit={handleCriarObjetivo}>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Título do Objetivo *
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={novoObjetivo.tituloObj}
                                    onChange={(e) => setNovoObjetivo({ ...novoObjetivo, tituloObj: e.target.value })}
                                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    placeholder="Ex: Viagem, Carro Novo, Reserva..."
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Valor Alvo (R$) *
                                </label>
                                <input
                                    type="number"
                                    required
                                    min="0"
                                    step="0.01"
                                    value={novoObjetivo.valorAlvo}
                                    onChange={(e) => setNovoObjetivo({ ...novoObjetivo, valorAlvo: e.target.value })}
                                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    placeholder="0,00"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Valor Inicial (R$)
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={novoObjetivo.valorAtual}
                                    onChange={(e) => setNovoObjetivo({ ...novoObjetivo, valorAtual: e.target.value })}
                                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    placeholder="0,00"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Data para Conclusão
                                </label>
                                <input
                                    type="date"
                                    value={novoObjetivo.dataTerminoObj}
                                    onChange={(e) => setNovoObjetivo({ ...novoObjetivo, dataTerminoObj: e.target.value })}
                                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                            </div>
                        </div>

                        <div className="flex gap-2">
                            <button
                                type="submit"
                                className="bg-[#40B26D] hover:bg-[#2A7D4C] text-white font-medium py-2 px-6 rounded-md transition-colors"
                            >
                                Criar Objetivo
                            </button>
                            <button
                                type="button"
                                onClick={() => setShowForm(false)}
                                className="bg-gray-500 hover:bg-gray-600 text-white font-medium py-2 px-6 rounded-md transition-colors"
                            >
                                Cancelar
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Lista de Objetivos ou Estado Vazio */}
            {objetivos.length > 0 ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                    {objetivos.map((objetivo) => {
                        const progresso = calcularProgresso(objetivo.valorAtual, objetivo.valorAlvo);

                        return (
                            <div key={objetivo._id} className="bg-white rounded-lg shadow-md p-6">
                                <div className="flex justify-between items-start mb-4">
                                    <h3 className="text-xl font-bold text-gray-800">{objetivo.tituloObj}</h3>
                                    {objetivo.objAlcancado && (
                                        <span className="bg-green-100 text-green-800 text-xs font-medium px-2 py-1 rounded-full">
                                            Concluído
                                        </span>
                                    )}
                                </div>

                                <div className="mb-4">
                                    <div className="flex justify-between text-sm text-gray-600 mb-1">
                                        <span>{progresso}%</span>
                                        <span>{formatarMoeda(objetivo.valorAtual)} / {formatarMoeda(objetivo.valorAlvo)}</span>
                                    </div>
                                    <div className="w-full bg-gray-200 rounded-full h-2">
                                        <div
                                            className={`h-2 rounded-full ${objetivo.objAlcancado ? 'bg-green-500' : 'bg-blue-500'}`}
                                            style={{ width: `${progresso}%` }}
                                        ></div>
                                    </div>
                                </div>

                                <div className="space-y-2 text-sm text-gray-600">
                                    <div className="flex justify-between">
                                        <span>Valor Atual:</span>
                                        <span className="font-medium">{formatarMoeda(objetivo.valorAtual)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>Valor Alvo:</span>
                                        <span className="font-medium">{formatarMoeda(objetivo.valorAlvo)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>Vencimento:</span>
                                        <span className="font-medium">{formatarData(objetivo.dataTerminoObj)}</span>
                                    </div>
                                </div>

                                {!objetivo.objAlcancado && (
                                    <button
                                        onClick={() => handleAdicionarValor(objetivo._id!, objetivo.valorAtual)}
                                        className="w-full mt-4 bg-[#40B26D] hover:bg-[#2A7D4C] text-white font-medium py-2 px-4 rounded-md transition-colors"
                                    >
                                        Adicionar Valor
                                    </button>
                                )}
                            </div>
                        );
                    })}
                </div>
            ) : (
                /* Estado Vazio - Quando não há objetivos */
                <div className="text-center py-12 bg-white rounded-lg shadow-md">
                    <div className="max-w-md mx-auto">
                        <div className="text-6xl mb-4">🎯</div>
                        <h3 className="text-2xl font-bold text-gray-800 mb-2">Nenhum objetivo criado</h3>
                        <p className="text-gray-600 mb-6">
                            Comece criando seu primeiro objetivo financeiro para acompanhar seu progresso!
                        </p>
                        <button
                            onClick={() => setShowForm(true)}
                            className="bg-[#051634] hover:bg-[#0a2a5a] text-white font-medium py-3 px-8 rounded-lg transition-colors text-lg"
                        >
                            + Criar Primeiro Objetivo
                        </button>
                    </div>
                </div>
            )}

            {/* Botão para adicionar quando já tem objetivos */}
            {objetivos.length > 0 && (
                <div className="mt-8 text-center">
                    <button
                        onClick={() => setShowForm(true)}
                        className="bg-[#051634] hover:bg-[#0a2a5a] text-white font-medium py-3 px-8 rounded-lg transition-colors"
                    >
                        + Adicionar Novo Objetivo
                    </button>
                </div>
            )}
        </div>
    );
};

export default Objetivos;