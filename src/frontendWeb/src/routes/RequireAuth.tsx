import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";

function isLogged() {
  try {
    return Boolean(localStorage.getItem("token"));
  } catch {
    return false;
  }
}

export default function RequireAuth({ children }: { children: ReactNode }) {
  const location = useLocation();

  // Se não estiver logado, manda para /login e guarda rota de origem
  if (!isLogged()) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // se logado, renderiza children (sem usar setState aqui)
  return <>{children}</>;
}