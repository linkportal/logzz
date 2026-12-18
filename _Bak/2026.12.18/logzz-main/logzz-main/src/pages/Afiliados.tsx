import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Link as LinkIcon, Users, CreditCard, Percent } from 'lucide-react';

export default function Afiliados() {
  const [links, setLinks] = useState<any[]>([]);

  useEffect(() => {
    const dados = JSON.parse(localStorage.getItem('logzz01_links') || '[]');
    setLinks(dados);
  }, []);

  const usuario = JSON.parse(localStorage.getItem('logzz01_usuario') || '{}');
  const linksUsuario = links.filter((l: any) => l.afiliado_id === usuario.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-dark">Programa de Afiliados</h1>
        <p className="text-gray-500">
          Gere links de rastreamento e ganhe comissões sobre cada venda
        </p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h3 className="font-semibold text-dark mb-4">Como funciona</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
            <LinkIcon size={20} className="text-blue-600" />
            <span className="text-sm text-gray-600">Gere seu link único</span>
          </div>
          <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg">
            <Users size={20} className="text-green-600" />
            <span className="text-sm text-gray-600">Divulgue o produto</span>
          </div>
          <div className="flex items-center gap-3 p-3 bg-purple-50 rounded-lg">
            <Percent size={20} className="text-purple-600" />
            <span className="text-sm text-gray-600">Ganhe comissão por venda</span>
          </div>
        </div>
      </div>

      <div className="table-container">
        <div className="p-4 border-b border-gray-100 flex justify-between items-center">
          <h3 className="font-semibold text-dark">Meus Links de Afiliado</h3>
          {linksUsuario.length === 0 && (
            <p className="text-sm text-gray-500">Cadastre-se como afiliado para gerar links</p>
          )}
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100">
              <th className="px-4 py-3 text-left text-gray-500 text-xs font-medium">Código</th>
              <th className="px-4 py-3 text-left text-gray-500 text-xs font-medium">Produto</th>
              <th className="px-4 py-3 text-center text-gray-500 text-xs font-medium">Cliques</th>
              <th className="px-4 py-3 text-center text-gray-500 text-xs font-medium">Vendas</th>
              <th className="px-4 py-3 text-right text-gray-500 text-xs font-medium">Comissão</th>
              <th className="px-4 py-3 text-left text-gray-500 text-xs font-medium">Link</th>
            </tr>
          </thead>
          <tbody>
            {linksUsuario.length > 0 ? linksUsuario.map((l: any) => (
              <tr key={l.id} className="border-b border-gray-50">
                <td className="px-4 py-3 text-dark font-mono text-sm">{l.codigo_rastreamento}</td>
                <td className="px-4 py-3 text-gray-600">{l.produto_nome || 'Produto'}</td>
                <td className="px-4 py-3 text-center text-gray-600">{l.cliques}</td>
                <td className="px-4 py-3 text-center text-gray-600">{l.vendas}</td>
                <td className="px-4 py-3 text-right text-dark font-medium">
                  R$ {parseFloat(l.comissao_total || 0).toFixed(2)}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={l.url_destino}
                      readOnly
                      className="w-32 px-2 py-1 border border-gray-300 rounded text-xs bg-gray-50"
                    />
                    <button
                      className="px-2 py-1 bg-primary text-white text-xs rounded hover:bg-primary-dark transition-colors"
                      onClick={() => navigator.clipboard.writeText(l.url_destino)}
                    >
                      Copiar
                    </button>
                  </div>
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan="6" className="px-4 py-8 text-center text-gray-500">
                  Nenhum link de afiliado encontrado
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {usuario.tipo === 'admin' && (
        <div className="table-container">
          <div className="p-4 border-b border-gray-100">
            <h3 className="font-semibold text-dark">Todos os Afiliados (Admin)</h3>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="px-4 py-3 text-left text-gray-500 text-xs font-medium">Nome</th>
                <th className="px-4 py-3 text-left text-gray-500 text-xs font-medium">E-mail</th>
                <th className="px-4 py-3 text-center text-gray-500 text-xs font-medium">Vendas</th>
                <th className="px-4 py-3 text-right text-gray-500 text-xs font-medium">Comissões</th>
              </tr>
            </thead>
            <tbody>
              {(JSON.parse(localStorage.getItem('logzz01_usuarios') || '[]') as any[])
                .filter((u: any) => u.tipo === 'afiliado')
                .map((u: any) => {
                  const vendas = JSON.parse(localStorage.getItem('logzz01_vendas') || '[]');
                  const vendasU = vendas.filter((v: any) => v.afiliado_id === u.id);
                  const total = vendasU.reduce((sum: number, v: any) => sum + parseFloat(v.comissao_valor || 0), 0);
                  return (
                    <tr key={u.id} className="border-b border-gray-50">
                      <td className="px-4 py-3 text-dark">{u.nome}</td>
                      <td className="px-4 py-3 text-gray-600">{u.email}</td>
                      <td className="px-4 py-3 text-center text-gray-600">{vendasU.length}</td>
                      <td className="px-4 py-3 text-right text-dark font-medium">R$ {total.toFixed(2)}</td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
