import { useState, useEffect, useCallback } from 'react';

export interface Usuario {
  id: string;
  nome: string;
  email: string;
  tipo: 'admin' | 'produtor' | 'fornecedor' | 'afiliado';
}

export function useAuth() {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem('logzz01_usuario');
    if (saved) {
      setUsuario(JSON.parse(saved));
    }
    setCarregando(false);
  }, []);

  const login = useCallback((usuarioData: Usuario) => {
    localStorage.setItem('logzz01_usuario', JSON.stringify(usuarioData));
    setUsuario(usuarioData);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('logzz01_usuario');
    setUsuario(null);
    window.location.href = '/login';
  }, []);

  const isAutenticado = !!usuario;
  const isAdmin = usuario?.tipo === 'admin';
  const isProdutor = usuario?.tipo === 'admin' || usuario?.tipo === 'produtor';
  const isAfiliado = usuario?.tipo === 'admin' || usuario?.tipo === 'afiliado';

  return {
    usuario,
    carregando,
    login,
    logout,
    isAutenticado,
    isAdmin,
    isProdutor,
    isAfiliado,
  };
}
