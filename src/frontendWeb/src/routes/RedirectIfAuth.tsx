import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";

function isLogged() {
  try {
    return Boolean(localStorage.getItem("token"));
  } catch {
    return false;
  }
}

export default function RedirectIfAuth({ children }: { children: ReactNode }) {
  // se já logado, redireciona para home
  if (isLogged()) {
    return <Navigate to="/" replace />;
  }
  return <>{children}</>;
}