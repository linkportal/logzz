import { Link, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { LayoutDashboard, Package, User, Shield, LogOut, Menu, X, CircleUser } from 'lucide-react';

export default function Navbar() {
  const [aberto, setAberto] = useState(false);
  const location = useLocation();

  const usuario = typeof window !== 'undefined'
    ? (() => {
        const saved = localStorage.getItem('logzz01_usuario');
        return saved ? JSON.parse(saved) : null;
      })()
    : null;

  const itens = [
    { path: '/dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
    { path: '/produtos', label: 'Produtos', icon: <Package size={20} /> },
    { path: '/afiliados', label: 'Afiliados', icon: <User size={20} /> },
  ];

  const adminItens = [
    { path: '/admin', label: 'Admin', icon: <Shield size={20} /> },
  ];

  const ehAtivo = (path: string) => location.pathname === path;

  return (
    <nav className="bg-white border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <Link to="/" className="flex items-center gap-2">
            <span className="text-primary font-bold text-xl tracking-tight">Logzz</span>
            <span className="text-secondary font-bold text-xl">01</span>
          </Link>

          <div className="hidden md:flex items-center gap-6">
            {itens.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  ehAtivo(item.path)
                    ? 'bg-primary-100 text-primary'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-primary'
                }`}
              >
                {item.icon} {item.label}
              </Link>
            ))}
            {usuario?.tipo === 'admin' && (
              <div className="hidden md:block">
                {adminItens.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                      ehAtivo(item.path)
                        ? 'bg-primary-100 text-primary'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-primary'
                    }`}
                  >
                    {item.icon} {item.label}
                  </Link>
                ))}
              </div>
            )}
            <div className="flex items-center gap-3">
              {usuario ? (
                <div className="flex items-center gap-2 pl-4 border-l border-gray-200">
                  <div className="text-right hidden sm:block">
                    <p className="text-sm font-medium text-dark">{usuario.nome}</p>
                    <p className="text-xs text-gray-500 capitalize">{usuario.tipo}</p>
                  </div>
                  <button
                    onClick={() => {
                      localStorage.removeItem('logzz01_usuario');
                      window.location.href = '/login';
                    }}
                    className="flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-gray-600 hover:text-danger hover:bg-red-50 rounded-md transition-colors"
                  >
                    <LogOut size={16} /> Sair
                  </button>
                </div>
              ) : (
                <>
                  <Link to="/login" className="px-4 py-2 text-sm font-medium text-primary hover:bg-primary-50 rounded-md transition-colors">
                    Entrar
                  </Link>
                  <Link to="/cadastro" className="px-4 py-2 text-sm font-medium text-white bg-primary rounded-md hover:bg-primary-dark transition-colors">
                    Cadastre-se
                  </Link>
                </>
              )}
            </div>
          </div>

          <div className="md:hidden flex items-center">
            <button
              onClick={() => setAberto(!aberto)}
              className="text-gray-600 hover:text-primary"
              aria-label="Abrir menu"
            >
              {aberto ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {aberto && (
        <div className="md:hidden bg-white border-t border-gray-100">
          <div className="px-4 py-4 space-y-4">
            {itens.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setAberto(false)}
                className={`flex items-center gap-3 px-3 py-3 rounded-md text-sm font-medium transition-colors ${
                  ehAtivo(item.path)
                    ? 'bg-primary-100 text-primary'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-primary'
                }`}
              >
                {item.icon} {item.label}
              </Link>
            ))}
            {usuario?.tipo === 'admin' && (
              <Link
                to="/admin"
                onClick={() => setAberto(false)}
                className="flex items-center gap-3 px-3 py-3 rounded-md text-sm font-medium text-gray-600 hover:bg-gray-50 hover:text-primary transition-colors"
              >
                <Shield size={20} /> Admin
              </Link>
            )}
            <div className="pt-4 border-t border-gray-100">
              {usuario ? (
                <button
                  onClick={() => {
                    localStorage.removeItem('logzz01_usuario');
                    window.location.href = '/login';
                    setAberto(false);
                  }}
                  className="flex items-center gap-3 w-full px-3 py-3 text-sm font-medium text-gray-600 hover:text-danger hover:bg-red-50 rounded-md transition-colors"
                >
                  <LogOut size={16} /> Sair
                </button>
              ) : (
                <>
                  <Link to="/login" className="block px-3 py-3 text-sm font-medium text-primary hover:bg-primary-50 rounded-md transition-colors">
                    Entrar
                  </Link>
                  <Link to="/cadastro" className="block px-3 py-3 text-sm font-medium text-white bg-primary text-white rounded-md hover:bg-primary-dark transition-colors mt-2">
                    Cadastre-se
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
