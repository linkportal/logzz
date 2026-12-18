import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, User, Phone, MapPin, Id } from 'lucide-react';

export default function Cadastro() {
  const [dados, setDados] = useState({
    nome: '',
    email: '',
    senha: '',
    tipo: 'afiliado' as 'afiliado' | 'produtor' | 'fornecedor',
    cpf_cnpj: '',
    telefone: '',
    cidade: '',
    estado: '',
  });
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');
  const navigate = useNavigate();

  const handleCadastro = (e: React.FormEvent) => {
    e.preventDefault();
    setErro('');
    setSucesso('');

    const usuarios = JSON.parse(localStorage.getItem('logzz01_usuarios') || '[]');

    if (usuarios.find((u: any) => u.email === dados.email)) {
      setErro('Este e-mail já está cadastrado');
      return;
    }

    const novoUsuario = {
      id: Date.now().toString(),
      ...dados,
      ativo: true,
      criado_em: new Date().toISOString(),
    };

    usuarios.push(novoUsuario);
    localStorage.setItem('logzz01_usuarios', JSON.stringify(usuarios));

    // Criar link de afiliado se for afiliado
    if (dados.tipo === 'afiliado') {
      const links = JSON.parse(localStorage.getItem('logzz01_links') || '[]');
      const codigo = `AFL-${novoUsuario.id}-${Math.random().toString(36).substr(2, 8)}`;
      links.push({
        id: Date.now().toString(),
        afiliado_id: novoUsuario.id,
        codigo_rastreamento: codigo,
        url_destino: `${window.location.origin}/?ref=${codigo}`,
        cliques: 0,
        vendas: 0,
        comissao_total: 0,
        ativo: true,
        criado_em: new Date().toISOString(),
      });
      localStorage.setItem('logzz01_links', JSON.stringify(links));
    }

    setSucesso('Conta criada com sucesso! Redirecionando...');
    setTimeout(() => navigate('/login'), 1500);
  };

  const tipos = [
    { value: 'afiliado', label: 'Afiliado', desc: 'Divulgue produtos e ganhe comissões' },
    { value: 'produtor', label: 'Produtor', desc: 'Cadastre e venda seus próprios produtos' },
    { value: 'fornecedor', label: 'Fornecedor', desc: 'Forneça produtos para revenda' },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="max-w-md w-full bg-white rounded-xl shadow-sm border border-gray-100 p-8">
        <div className="text-center mb-8">
          <span className="text-primary font-bold text-2xl tracking-tight">Logzz</span>
          <span className="text-secondary font-bold text-2xl">01</span>
          <p className="mt-2 text-gray-500 text-sm">Crie sua conta</p>
        </div>

        {erro && (
          <div className="mb-6 p-3 rounded-md bg-red-50 border border-red-100 text-red-700 text-sm">
            {erro}
          </div>
        )}
        {sucesso && (
          <div className="mb-6 p-3 rounded-md bg-green-50 border border-green-100 text-green-700 text-sm">
            {sucesso}
          </div>
        )}

        <form onSubmit={handleCadastro} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">
              Tipo de Usuário
            </label>
            <select
              value={dados.tipo}
              onChange={(e) => setDados({ ...dados, tipo: e.target.value as any })}
              className="w-full px-3 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
            >
              {tipos.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label} — {t.desc}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Nome</label>
              <input
                type="text"
                className="input"
                placeholder="Seu nome completo"
                value={dados.nome}
                onChange={(e) => setDados({ ...dados, nome: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">E-mail</label>
              <input
                type="email"
                className="input"
                placeholder="seu@email.com"
                value={dados.email}
                onChange={(e) => setDados({ ...dados, email: e.target.value })}
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Senha</label>
            <input
              type="password"
              className="input"
              placeholder="Mínimo 6 caracteres"
              value={dados.senha}
              onChange={(e) => setDados({ ...dados, senha: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">CPF / CNPJ</label>
              <input
                type="text"
                className="input"
                placeholder="000.000.000-00"
                value={dados.cpf_cnpj}
                onChange={(e) => setDados({ ...dados, cpf_cnpj: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Telefone</label>
              <input
                type="tel"
                className="input"
                placeholder="(11) 99999-9999"
                value={dados.telefone}
                onChange={(e) => setDados({ ...dados, telefone: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Cidade</label>
              <input
                type="text"
                className="input"
                placeholder="São Paulo"
                value={dados.cidade}
                onChange={(e) => setDados({ ...dados, cidade: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Estado</label>
              <input
                type="text"
                className="input"
                placeholder="SP"
                maxLength="2"
                value={dados.estado}
                onChange={(e) => setDados({ ...dados, estado: e.target.value })}
              />
            </div>
          </div>

          <button type="submit" className="w-full btn-primary">
            Criar Conta
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-500">
          Já tem conta?{' '}
          <Link to="/login" className="text-primary font-medium hover:underline">
            Entrar
          </Link>
        </p>
      </div>
    </div>
  );
}
