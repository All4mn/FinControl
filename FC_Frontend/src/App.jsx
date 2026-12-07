import { useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import LandingPage from "./pages/landingpage/LandingPage.jsx";
import Login from "./pages/login/Login.jsx";
import RecuperarSenha from "./pages/recuperarSenha/RecuperarSenha.jsx";
import Cadastro from "./pages/cadastro/Cadastro.jsx";
import CompletarCadastro from "./pages/completarCadastro/CompletarCadastro.jsx";
import Dashboard from "./pages/dashboard/Dashboard.jsx";
import Logs from "./pages/logsTransacoes/Logs.jsx";
import CategoriaPage from "./pages/categoria/CategoriaPage.jsx";
import StatusUsuario from "./pages/statusUsuario/StatusUsuario.jsx";
import Carteira from "./pages/carteira/Carteira.jsx";
import CarteirasAdmin from "./pages/carteiras/CarteirasAdmin.jsx";
import CreateMoeda from "./pages/createMoeda/createMoeda.jsx";
// import Relatorios from "./pages/relatorios/Relatorios.jsx"
// import Arquivados from "./pages/arquivados/Arquivados.jsx"
// import NovaConta from "./pages/novaConta/NovaConta.jsx"
import Conta from "./pages/conta/Conta.jsx";
import CarteiraHasConta from "./pages/carteiraHasConta/CarteiraHasConta.jsx";
import Transacoes from "./pages/transacoes/Transacoes.jsx";
import Arquivados from "./pages/transacoes/Arquivados.jsx";
import Relatorios from "./pages/relatorios/Relatorios.jsx";
import Configuracoes from "./pages/configuracoes/Configuracoes.jsx";
import { applyAccessibilityPreferences } from "./utils/accessibilityPreferences.js";

export default function App() {
  useEffect(() => {
    applyAccessibilityPreferences();
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />

        <Route path="/login" element={<Login />} />

        <Route path="/esqueci-senha" element={<RecuperarSenha />} />

        <Route path="/cadastro" element={<Cadastro />} />
        <Route path="/configuracoes" element={<Configuracoes />} />

        <Route path="/completar-cadastro" element={<CompletarCadastro />} />

        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/dashboard/transacoes" element={<Transacoes />} />
        <Route path="/dashboard/arquivados" element={<Arquivados />} />
        <Route path="/dashboard/relatorios" element={<Relatorios />} />

        <Route path="/dashboard/logs" element={<Logs />} />

        <Route path="/create-moeda" element={<CreateMoeda />} />

        <Route path="/dashboard/status-usuario" element={<StatusUsuario />} />

        <Route path="/dashboard/conta" element={<Conta />} />
        <Route path="/dashboard/carteira" element={<Carteira />} />
        <Route path="/dashboard/carteiras" element={<CarteirasAdmin />} />
        <Route path="/carteiras" element={<CarteirasAdmin />} />
        <Route path="/categorias" element={<CategoriaPage />} />
        <Route
          path="/dashboard/carteira-has-conta"
          element={<CarteiraHasConta />}
        />

        {/* <Route path="/dashboard/conta" element={<NovaConta />} /> */}
      </Routes>
    </BrowserRouter>
  );
}
