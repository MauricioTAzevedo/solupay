import { useState, useEffect } from 'react';

export interface Categoria {
  _id?: string;
  nomeCategoria: string;
  tipoCategoria: string;
  usuarioId?: string;
}

const API_BASE_URL = 'http://localhost:4000';


const isTokenExpirado = (token: string): boolean => {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    const expirado = Date.now() >= payload.exp * 1000;
    
    console.log('🔍 Verificação do token:');
    console.log('   Expira em:', new Date(payload.exp * 1000));
    console.log('   Agora:', new Date());
    console.log('   Está expirado?', expirado);
    
    return expirado;
  } catch (error) {
    console.error('❌ Erro ao decodificar token:', error);
    return true;
  }
};


const renovarToken = async (): Promise<string | null> => {
  try {
    const refreshToken = localStorage.getItem('refreshToken');
    
    if (!refreshToken) {
      console.log('⚠️ Nenhum refresh token encontrado');
      return null;
    }

    console.log('🔄 Tentando renovar token...');
    
    const response = await fetch(`${API_BASE_URL}/api/auth/refresh`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refreshToken })
    });

    if (response.ok) {
      const data = await response.json();
      console.log('✅ Token renovado com sucesso');
      
      
      localStorage.setItem('token', data.token);
      if (data.refreshToken) {
        localStorage.setItem('refreshToken', data.refreshToken);
      }
      
      return data.token;
    } else {
      console.log('❌ Falha ao renovar token, status:', response.status);
      return null;
    }
  } catch (error) {
    console.error('❌ Erro ao renovar token:', error);
    return null;
  }
};


const fazerLogout = () => {
  console.log('🚪 Fazendo logout...');
  localStorage.removeItem('token');
  localStorage.removeItem('refreshToken');
  localStorage.removeItem('usuarioId');
  
  
  window.location.href = '/login';
};


export const useCategorias = (usuarioId?: string) => {
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

 
  const getAuthHeaders = async (): Promise<HeadersInit> => {
    let token = localStorage.getItem('token');
    
    console.log('🔐 Token no localStorage:', token);

    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };

    if (token) {
      
      if (isTokenExpirado(token)) {
        console.log('🕒 Token expirado, tentando renovar...');
        const novoToken = await renovarToken();
        
        if (novoToken) {
          token = novoToken;
          console.log('✅ Usando novo token renovado');
        } else {
          console.log('❌ Não foi possível renovar o token');
          fazerLogout();
          throw new Error('Sessão expirada. Faça login novamente.');
        }
      } else {
        console.log('✅ Token válido');
      }

      headers['Authorization'] = `Bearer ${token}`;
      
      if (usuarioId) {
        headers['x-user-id'] = usuarioId;
      }
      
      console.log('📤 Headers com Authorization:', headers);
    } else {
      console.warn('⚠️ Nenhum token encontrado no localStorage');
      fazerLogout();
      throw new Error('Usuário não autenticado');
    }

    return headers;
  };

  // Buscar categorias do BACKEND 
  const fetchCategorias = async () => {
    try {
      setLoading(true);
      setError(null);
      
      if (!usuarioId) {
        console.log('⏳ Aguardando ID do usuário...');
        setCategorias([]);
        return;
      }
      
      console.log('🔵 Buscando categorias do usuário:', usuarioId);
      
      const headers = await getAuthHeaders(); 
      
      console.log('📤 Headers completos:', headers);
      
      const response = await fetch(`${API_BASE_URL}/api/categorias`, {
        headers: headers,
      });
      
      console.log('📥 Response status:', response.status);
      
      if (response.status === 401) {
        const errorText = await response.text();
        console.log('❌ 401 Unauthorized - Detalhes:', errorText);
        fazerLogout();
        throw new Error(`Sessão expirada: ${errorText}`);
      }
      
      if (!response.ok) {
        throw new Error(`Erro ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      console.log('✅ Categorias recebidas:', data);
      
      setCategorias(data.categorias || data || []);
      
    } catch (err) {
      console.error('Erro ao buscar categorias:', err);
      setError(err instanceof Error ? err.message : 'Erro ao buscar categorias');
      
      
      if (err instanceof Error && err.message.includes('Sessão expirada')) {
        fazerLogout();
      }
    } finally {
      setLoading(false);
    }
  };

  // Criar categoria 
  const criarCategoria = async (categoriaData: Omit<Categoria, '_id' | 'usuarioId'>) => {
    try {
      setLoading(true);
      setError(null);

      if (!usuarioId) {
        throw new Error('Usuário não autenticado');
      }

      console.log('🟡 Criando categoria para o usuário:', usuarioId);

      
      const dadosComUsuario = {
        ...categoriaData,
        usuarioId 
      };

      
      const headers = await getAuthHeaders();

      console.log('📤 Enviando requisição POST para categorias...');
      const response = await fetch(`${API_BASE_URL}/api/categorias`, {
        method: 'POST',
        headers: headers, // ✅ Agora headers é uma Promise resolvida
        body: JSON.stringify(dadosComUsuario),
      });

      console.log('📥 Response status:', response.status);

      if (response.status === 401) {
        const errorText = await response.text();
        console.log('❌ 401 Unauthorized ao criar categoria');
        fazerLogout();
        throw new Error(`Sessão expirada: ${errorText}`);
      }

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Erro ${response.status}: ${errorText}`);
      }

      const novaCategoria = await response.json();
      console.log('✅ Categoria criada com sucesso:', novaCategoria);
      
      
      await fetchCategorias();
      
      return novaCategoria;

    } catch (err) {
      console.error('Erro ao criar categoria:', err);
      setError(err instanceof Error ? err.message : 'Erro ao criar categoria');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Excluir categoria 
  const excluirCategoria = async (id: string) => {
    try {
      setLoading(true);
      setError(null);

      console.log('🗑️ Excluindo categoria ID:', id);

      
      const headers = await getAuthHeaders();

      const response = await fetch(`${API_BASE_URL}/api/categorias/${id}`, {
        method: 'DELETE',
        headers: headers,
      });

      console.log('📥 Response status:', response.status);

      if (response.status === 401) {
        const errorText = await response.text();
        console.log('❌ 401 Unauthorized ao excluir categoria');
        fazerLogout();
        throw new Error(`Sessão expirada: ${errorText}`);
      }

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Erro ${response.status}: ${errorText}`);
      }

      const result = await response.json();
      console.log('✅ Categoria excluída com sucesso:', result);

     
      setCategorias(prev => prev.filter(cat => cat._id !== id));
      
      return result;

    } catch (err) {
      console.error('❌ Erro ao excluir categoria:', err);
      setError(err instanceof Error ? err.message : 'Erro ao excluir categoria');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Editar categoria 
  const editarCategoria = async (id: string, categoriaData: Partial<Categoria>) => {
    try {
      setLoading(true);
      setError(null);

      console.log('✏️ Editando categoria:', { id, ...categoriaData });

     
      const headers = await getAuthHeaders();

      const response = await fetch(`${API_BASE_URL}/api/categorias/${id}`, {
        method: 'PUT',
        headers: headers,
        body: JSON.stringify(categoriaData),
      });

      console.log('📥 Response status:', response.status);

      if (response.status === 401) {
        const errorText = await response.text();
        console.log('❌ 401 Unauthorized ao editar categoria');
        fazerLogout();
        throw new Error(`Sessão expirada: ${errorText}`);
      }

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Erro ${response.status}: ${errorText}`);
      }

      const result = await response.json();
      console.log('✅ Categoria editada com sucesso:', result);

      
      setCategorias(prev => 
        prev.map(cat => 
          cat._id === id ? { ...cat, ...categoriaData } : cat
        )
      );
      
      return result;
      
    } catch (err) {
      console.error('❌ Erro ao editar categoria:', err);
      setError(err instanceof Error ? err.message : 'Erro ao editar categoria');
      throw err;
    } finally {
      setLoading(false);
    }
  };

 
  const verificarStatusToken = () => {
    const token = localStorage.getItem('token');
    
    if (!token) {
      console.log('❌ Nenhum token encontrado');
      return 'Nenhum token encontrado';
    }
    
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const expiracao = new Date(payload.exp * 1000);
      const agora = new Date();
      const expirado = agora > expiracao;
      const tempoRestanteMinutos = Math.round((expiracao.getTime() - agora.getTime()) / 1000 / 60);
      
      console.log('🔍 DIAGNÓSTICO DO TOKEN:');
      console.log('   📧 Email:', payload.email);
      console.log('   👤 ID:', payload.id);
      console.log('   ⏰ Expira em:', expiracao.toLocaleString());
      console.log('   🕒 Agora:', agora.toLocaleString());
      console.log('   ❓ Expirado?', expirado);
      console.log('   ⏱️ Tempo restante:', tempoRestanteMinutos, 'minutos');
      
      return {
        email: payload.email,
        id: payload.id,
        expiracao: expiracao.toLocaleString(),
        expirado,
        tempoRestanteMinutos
      };
      
    } catch (e) {
      console.log('❌ Token inválido:', e);
      return 'Token inválido';
    }
  };


  useEffect(() => {
    if (usuarioId) {
      console.log('🎯 Hook de categorias inicializado para usuário:', usuarioId);
      fetchCategorias();
    } else {
      setCategorias([]); 
    }
  }, [usuarioId]);

  return {
    categorias,
    loading,
    error,
    fetchCategorias,
    criarCategoria,
    excluirCategoria,
    editarCategoria,
    verificarStatusToken, 
  };
};


export const diagnosticoToken = () => {
  const token = localStorage.getItem('token');
  
  if (!token) {
    console.log('❌ Nenhum token encontrado');
    return;
  }
  
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    const expiracao = new Date(payload.exp * 1000);
    const agora = new Date();
    
    console.log('🔍 DIAGNÓSTICO DO TOKEN:');
    console.log('   📧 Email:', payload.email);
    console.log('   👤 ID:', payload.id);
    console.log('   ⏰ Expira em:', expiracao.toLocaleString());
    console.log('   🕒 Agora:', agora.toLocaleString());
    console.log('   ❓ Expirado?', agora > expiracao);
    console.log('   ⏱️ Tempo restante:', Math.round((expiracao.getTime() - agora.getTime()) / 1000 / 60), 'minutos');
    
  } catch (e) {
    console.log('❌ Token inválido:', e);
  }
};