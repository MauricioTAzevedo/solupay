import { useState, useEffect } from 'react';
import { getCurrentUser, isAuthenticated, logout } from '../services/auth';
import type { User } from '../@types/user';

export const useAuthUser = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadUser = () => {
      try {
        if (isAuthenticated()) {
          const userData = getCurrentUser();
          setUser(userData);
        } else {
          setUser(null);
        }
      } catch (error) {
        console.error('Erro ao carregar usuário:', error);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    loadUser();

    const handleStorageChange = () => {
      loadUser();
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const handleLogout = async (): Promise<void> => {
    try {
      await logout();
      setUser(null);
    } catch (error) {
      console.error('Erro durante logout:', error);
      setUser(null);
    }
  };

  return {
    user,
    loading,
    userId: user?._id || null,
    userEmail: user?.email || null,
    userName: user?.nome || null,
    isAuthenticated: !!user,
    logout: handleLogout
  };
};