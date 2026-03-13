// src/hooks/useAuthUser.ts
import { useState, useEffect } from 'react';
import { getUser, clearAuthData } from '../../storage/auth';
import type { User } from '../../@types/user';

export const useAuthUser = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // 🔹 Carrega o usuário ao iniciar o app
  useEffect(() => {
    const loadUser = async () => {
      try {
        const userData = await getUser();
        setUser(userData);
      } catch (error) {
        console.error('Erro ao carregar usuário:', error);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, []);

  // 🔹 Logout (opcional)
  const handleLogout = async () => {
    try {
      await clearAuthData();
      setUser(null);
    } catch (error) {
      console.error('Erro durante logout:', error);
    }
  };

  return {
    user,
    loading,
    userId: user?._id ?? null,
    userEmail: user?.email ?? null,
    userName: user?.nome ?? null,
    isAuthenticated: !!user,
    logout: handleLogout,
  };
};
