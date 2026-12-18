import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { Shield, User, LogOut, LayoutDashboard } from 'lucide-react';

// Páginas
import Login from './pages/Login';
import Cadastro from './pages/Cadastro';
import Dashboard from './pages/Dashboard';
import Produtos from './pages/Produtos';
import Afiliados from './pages/Afiliados';
import Admin from './pages/Admin';
import Navbar from './components/Navbar';

// Verifica autenticação do localStorage (modo demo até backend Neon funcionar)
function getUsuarioLogado() {
  if (typeof window === 'undefined') return null;
  const saved = localStorage.getItem('logzz01_usuario');
  return saved ? JSON.parse(saved) : null;
}

function Protegida({ children }: { children: React.ReactNode }) {
  const usuario = getUsuarioLogado();
  return usuario ? <>{children}</> : <Navigate to="/login" replace />;
}

function NaoAutenticado({ children }: { children: React.ReactNode }) {
  const usuario = getUsuarioLogado();
  return !usuario ? <>{children}</> : <Navigate to="/dashboard" replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        {/* Páginas públicas */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route
          path="/login"
          element={
            <NaoAutenticado>
              <Login />
            </NaoAutenticado>
          }
        />
        <Route
          path="/cadastro"
          element={
            <NaoAutenticado>
              <Cadastro />
            </NaoAutenticado>
          }
        />

        {/* Páginas protegidas */}
        <Route
          path="/dashboard"
          element={
            <Protegida>
              <Dashboard />
            </Protegida>
          }
        />
        <Route
          path="/produtos"
          element={
            <Protegida>
              <Produtos />
            </Protegida>
          }
        />
        <Route
          path="/afiliados"
          element={
            <Protegida>
              <Afiliados />
            </Protegida>
          }
        />
        <Route
          path="/admin"
          element={
            <Protegida>
              <Admin />
            </Protegida>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
