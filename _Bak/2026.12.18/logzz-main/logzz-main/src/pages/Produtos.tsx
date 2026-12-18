import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Tag, Cube, Image } from 'lucide-react';

export default function Produtos() {
  const [produtos, setProdutos] = useState<any[]>([]);
  const [abrirModal, setAbrirModal] = useState(false);
  const [novoProduto, setNovoProduto] = useState({
    nome: '',
    descricao: '',
    preco: '',
    estoque: '',
    categoria: '',
    imagem: '',
    comissao: '10',
  });

  useEffect(() => {
    const dados = JSON.parse(localStorage.getItem('logzz01_produtos') || '[]');
    setProdutos(dados);
  }, []);

  const usuario = JSON.parse(localStorage.getItem('logzz01_usuario') || '{}');
  const ehProdutor = usuario.tipo === 'admin' || usuario.tipo === 'produtor';

  const handleSalvar = (e: React.FormEvent) => {
    e.preventDefault();
    const produto = {
      id: Date.now().toString(),
      nome: novoProduto.nome,
      descricao: novoProduto.descricao,
      preco: parseFloat(novoProduto.preco) || 0,
      estoque: parseInt(novoProduto.estoque) || 0,
      categoria: novoProduto.categoria,
      imagem: novoProduto.imagem || 'https://via.placeholder.com/300x200?text=Produto',
      comissao_percentual: parseFloat(novoProduto.comissao) || 10,
      produtor_id: usuario.id,
      ativo: true,
      criado_em: new Date().toISOString(),
    };
    const atualizados = [...produtos, produto];
    localStorage.setItem('logzz01_produtos', JSON.stringify(atualizados));
    setProdutos(atualizados);
    setNovoProduto({
      nome: '', descricao: '', preco: '', estoque: '', categoria: '', imagem: '', comissao: '10',
    });
    setAbrirModal(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-dark">Produtos</h1>
          <p className="text-gray-500">Gerencie seu catálogo de produtos</p>
        </div>
        {ehProdutor && (
          <button
            onClick={() => setAbrirModal(true)}
            className="flex items-center gap-2 btn-primary"
          >
            <Plus size={20} /> Novo Produto
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {produtos.length === 0 ? (
          <div className="col-span-full flex flex-col items-center justify-center py-16 text-center">
            <Image size={64} className="text-gray-300 mb-4" />
            <p className="text-gray-500">Nenhum produto cadastrado</p>
            {ehProdutor && (
              <button onClick={() => setAbrirModal(true)} className="mt-4 btn-primary">
                Cadastrar primeiro produto
              </button>
            )}
          </div>
        ) : (
          produtos.map((p) => (
            <div key={p.id} className="card">
              <div className="h-48 bg-gray-100 rounded-lg overflow-hidden mb-4">
                <img
                  src={p.imagem}
                  alt={p.nome}
                  className="w-full h-full object-cover"
                />
              </div>
              <h3 className="font-bold text-dark mb-1">{p.nome}</h3>
              <p className="text-sm text-gray-500 mb-3">{p.descricao}</p>
              <div className="flex justify-between items-center mb-3">
                <span className="text-lg font-bold text-dark">R$ {parseFloat(p.preco).toFixed(2)}</span>
                <span className="text-xs font-medium bg-primary-100 text-primary px-2 py-1 rounded">
                  Comissão: {p.comissao_percentual}%
                </span>
              </div>
              <div className="flex items-center justify-between text-xs text-gray-500">
                <span>
                  <Cube size={14} className="mr-1" /> {p.estoque} em estoque
                </span>
                <span>{p.categoria}</span>
              </div>
            </div>
          ))
        )}
      </div>

      {abrirModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center" onClick={() => setAbrirModal(false)}>
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-xl font-bold text-dark mb-4">Cadastrar Produto</h2>
            <form onSubmit={handleSalvar} className="space-y-4">
              <div>
                <label className="label">Nome do Produto</label>
                <input
                  type="text"
                  className="input"
                  placeholder="Ex: Curso Online de Marketing"
                  value={novoProduto.nome}
                  onChange={(e) => setNovoProduto({ ...novoProduto, nome: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="label">Descrição</label>
                <textarea
                  className="input"
                  rows={3}
                  placeholder="Descreva seu produto"
                  value={novoProduto.descricao}
                  onChange={(e) => setNovoProduto({ ...novoProduto, descricao: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Preço (R$)</label>
                  <input
                    type="number"
                    step="0.01"
                    className="input"
                    placeholder="0.00"
                    value={novoProduto.preco}
                    onChange={(e) => setNovoProduto({ ...novoProduto, preco: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="label">Estoque</label>
                  <input
                    type="number"
                    className="input"
                    placeholder="0"
                    value={novoProduto.estoque}
                    onChange={(e) => setNovoProduto({ ...novoProduto, estoque: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Categoria</label>
                  <input
                    type="text"
                    className="input"
                    placeholder="Ex: Cursos"
                    value={novoProduto.categoria}
                    onChange={(e) => setNovoProduto({ ...novoProduto, categoria: e.target.value })}
                  />
                </div>
                <div>
                  <label className="label">Comissão (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    className="input"
                    placeholder="10"
                    value={novoProduto.comissao}
                    onChange={(e) => setNovoProduto({ ...novoProduto, comissao: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <label className="label">URL da Imagem</label>
                <input
                  type="url"
                  className="input"
                  placeholder="https://via.placeholder.com/300x200"
                  value={novoProduto.imagem}
                  onChange={(e) => setNovoProduto({ ...novoProduto, imagem: e.target.value })}
                />
              </div>
              <div className="flex gap-2 pt-4">
                <button type="submit" className="flex-1 btn-primary">Salvar</button>
                <button type="button" onClick={() => setAbrirModal(false)} className="flex-1 btn-outline">Cancelar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
