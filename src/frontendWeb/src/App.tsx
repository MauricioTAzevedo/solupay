import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout";
import Home from "./pages/HomePage";
import Contas from "./pages/Contas";
import Objetivos from "./pages/Objetivos";
import { InvestimentosPage } from "./pages/InvestimentosPage";
import InvestimentoDetailPage from "./pages/InvestimentoDetailPage";
import Grupos from "./pages/Grupos";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import RequireAuth from "./routes/RequireAuth";
import RedirectIfAuth from "./routes/RedirectIfAuth";
import Categoria from "./pages/Categoria";
import ContasDetalhes from "./pages/ContasDetalhes";
import GrupoDetalhesPage from "./pages/GrupoDetalhesPage";
import { Configuracoes } from "./pages/Configuracoes";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<RedirectIfAuth><LoginPage /></RedirectIfAuth>} />
        <Route path="/register" element={<RedirectIfAuth><RegisterPage /></RedirectIfAuth>} />
        <Route path="/forgot" element={<RedirectIfAuth><ForgotPasswordPage /></RedirectIfAuth>} />
        <Route path="/" element={<Layout />}>

          <Route path="login" element={<RedirectIfAuth><LoginPage /></RedirectIfAuth>} />
          <Route path="register" element={<RedirectIfAuth><RegisterPage /></RedirectIfAuth>} />

          <Route index element={<RequireAuth><Home /></RequireAuth>} />
          <Route path="contas" element={<RequireAuth><Contas /></RequireAuth>} />
          <Route path="/contas/:id" element={<ContasDetalhes />} />
          <Route path="objetivos" element={<RequireAuth><Objetivos /></RequireAuth>} />
          <Route path="configurar" element={<RequireAuth><Configuracoes /></RequireAuth>}></Route>
          <Route path="investimentos">
            <Route index element={<RequireAuth><InvestimentosPage /></RequireAuth>} />
            <Route path=":tipo" element={<RequireAuth><InvestimentoDetailPage /></RequireAuth>} />
          </Route>
          <Route path="forgot" element={<ForgotPasswordPage />} />
          <Route path="grupos">
            <Route index element={<RequireAuth><Grupos /></RequireAuth>} />
            <Route path=":id" element={<RequireAuth><GrupoDetalhesPage /></RequireAuth>} />
          </Route>
          <Route path="categoria" element={<RequireAuth><Categoria /></RequireAuth>}></Route>

          <Route path="app" element={<Navigate to="/" replace />} />


        </Route>
      </Routes>
    </BrowserRouter>
  );
}