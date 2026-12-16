import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { DollarSign, Users, ShoppingCart, TrendingUp, LayoutDashboard, Package } from 'lucide-react';

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalVendas: 0,
    totalComissoes: 0,
    totalProdutos: 0,
    totalClicks: 0,
  });

  useEffect(() => {
    const vendas = JSON.parse(localStorage.getItem('logzz01_vendas') || '[]');
    const produtos = JSON.parse(localStorage.getItem('logzz01_produtos') || '[]');
    const links = JSON.parse(localStorage.getItem('logzz01_links') || '[]');
    const usuario = JSON.parse(localStorage.getItem('logzz01_usuario') || '{}');

    const vendasUsuario = usuario.tipo === 'admin'
      ? vendas
      : vendas.filter((v: any) => v.afiliado_id === usuario.id || v.produtor_id === usuario.id);

    const produtosUsuario = usuario.tipo === 'admin'
      ? produtos
      : produtos.filter((p: any) => p.produtor_id === usuario.id);

    const totalVendas = vendasUsuario.reduce((sum: number, v: any) => sum + parseFloat(v.valor || 0), 0);
    const totalComissoes = vendasUsuario.reduce((sum: number, v: any) => sum + parseFloat(v.comissao_valor || 0), 0);
    const totalClicks = links.reduce((sum: number, l: any) => sum + l.cliques, 0);

    setStats({
      totalVendas,
      totalComissoes,
      totalProdutos: produtosUsuario.length,
      totalClicks,
    });
  }, []);

  const usuario = JSON.parse(localStorage.getItem('logzz01_usuario') || '{}');

  const estatisticas = [
    {
      titulo: 'Total Vendas',
      valor: `R$ ${stats.totalVendas.toFixed(2)}`,
      icon: <DollarSign size={24} />,
      cor: 'text-primary',
    },
    {
      titulo: 'Minhas Comissões',
      valor: `R$ ${stats.totalComissoes.toFixed(2)}`,
      icon: <TrendingUp size={24} />,
      cor: 'text-success',
    },
    {
      titulo: 'Meus Produtos',
      valor: stats.totalProdutos.toString(),
      icon: <ShoppingCart size={24} />,
      cor: 'text-info',
    },
    {
      titulo: 'Total Clicks',
      valor: stats.totalClicks.toString(),
      icon: <Users size={24} />,
      cor: 'text-warning',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-dark">Dashboard</h1>
        <p className="text-gray-500">
          Bem-vindo, <span className="font-medium capitalize">{usuario.nome}</span>
          ({usuario.tipo})
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {estatisticas.map((estat) => (
          <div key={estat.titulo} className="card">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-gray-500">{estat.titulo}</p>
                <p className="text-2xl font-bold text-dark mt-1">{estat.valor}</p>
              </div>
              <div className={`p-2 rounded-md ${estat.cor.replace('text', 'bg')}-100 ${estat.cor}`}>
                {estat.icon}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="table-container">
          <div className="p-4 border-b border-gray-100">
            <h3 className="font-semibold text-dark">Vendas Recentes</h3>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="px-4 py-3 text-left text-gray-500 text-xs font-medium">Cliente</th>
                <th className="px-4 py-3 text-left text-gray-500 text-xs font-medium">Produto</th>
                <th className="px-4 py-3 text-right text-gray-500 text-xs font-medium">Valor</th>
                <th className="px-4 py-3 text-right text-gray-500 text-xs font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {(JSON.parse(localStorage.getItem('logzz01_vendas') || '[]') as any[])
                .slice(0, 5)
                .map((v: any) => (
                  <tr key={v.id} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="px-4 py-3 text-dark">{v.cliente_nome || 'Cliente'}</td>
                    <td className="px-4 py-3 text-gray-600">{v.produto_nome || 'Produto'}</td>
                    <td className="px-4 py-3 text-right text-dark font-medium">
                      R$ {parseFloat(v.valor || 0).toFixed(2)}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`badge ${v.status === 'aprovado' ? 'badge-aprovado' : v.status === 'pago' ? 'badge-pago' : v.status === 'cancelado' ? 'badge-cancelado' : 'badge-pendente'}`}>
                        {v.status}
                      </span>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>

        <div className="table-container">
          <div className="p-4 border-b border-gray-100">
            <h3 className="font-semibold text-dark">Ações Rápidas</h3>
          </div>
          <div className="p-4 space-y-3">
            <Link to="/produtos" className="flex items-center gap-3 px-4 py-3 bg-primary-50 hover:bg-primary-100 text-primary rounded-lg transition-colors border border-primary-100">
              <Package size={20} />
              <span className="font-medium">Cadastrar Produto</span>
            </Link>
            <Link to="/afiliados" className="flex items-center gap-3 px-4 py-3 bg-gray-50 hover:bg-gray-100 text-gray-700 rounded-lg transition-colors border border-gray-100">
              <User size={20} />
              <span className="font-medium">Gerenciar Afiliados</span>
            </Link>
            <button className="flex items-center gap-3 px-4 py-3 bg-gray-50 hover:bg-gray-100 text-gray-700 rounded-lg transition-colors border border-gray-100">
              <DollarSign size={20} />
              <span className="font-medium">Ver Comissões</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
