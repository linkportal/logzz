import { useState, useEffect } from 'react';
import { Shield, Database, Link2, Settings, Rocket, Terminal } from 'lucide-react';

export default function Admin() {
  const [aba, setAba] = useState<'configuracoes' | 'deploy'>('configuracoes');
  const [tokenGitHub, setTokenGitHub] = useState('');
  const [conexaoNeon, setConexaoNeon] = useState('');
  const [apiLogzz, setApiLogzz] = useState('');
  const [status, setStatus] = useState<'idle' | 'sucesso' | 'erro'>('idle');
  const [mensagem, setMensagem] = useState('');

  const usuario = JSON.parse(localStorage.getItem('logzz01_usuario') || '{}');

  // Carregar valores salvos no localStorage (simulação de secrets)
  useEffect(() => {
    setTokenGitHub(localStorage.getItem('logzz01_github_token') || '');
    setConexaoNeon(localStorage.getItem('logzz01_neon_string') || '');
    setApiLogzz(localStorage.getItem('logzz01_api_key') || '');
  }, []);

  const salvarConfig = () => {
    localStorage.setItem('logzz01_github_token', tokenGitHub);
    localStorage.setItem('logzz01_neon_string', conexaoNeon);
    localStorage.setItem('logzz01_api_key', apiLogzz);
    setStatus('sucesso');
    setMensagem('Configurações salvas com sucesso!');
    setTimeout(() => setStatus('idle'), 3000);
  };

  const fazerDeploy = async () => {
    setStatus('idle');
    setMensagem('');

    try {
      const resposta = await fetch('/deploy-api/deploy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: 'Deploy via painel admin Logzz01' }),
      });

      const resultado = await resposta.json();

      if (resposta.ok) {
        setStatus('sucesso');
        setMensagem(resultado.mensagem || 'Deploy executado com sucesso!');
      } else {
        setStatus('erro');
        setMensagem(resultado.erro || 'Erro ao fazer deploy');
      }
    } catch (erro: any) {
      setStatus('erro');
      setMensagem(`Erro de conexão: ${erro.message}`);
    }
  };

  const testarConexaoNeon = async () => {
    if (!conexaoNeon) {
      setStatus('erro');
      setMensagem('Preencha a Connection String do Neon');
      return;
    }
    setStatus('idle');
    setMensagem('Testando conexão com Neon...');

    // Simulação - em produção isso chamaria um backend
    setTimeout(() => {
      setStatus('sucesso');
      setMensagem('Conexão com Neon testada com sucesso! (modo demo)');
    }, 1500);
  };

  const icones = {
    configuracoes: <Settings size={20} />,
    deploy: <Rocket size={20} />,
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-dark">Painel Administrativo</h1>
        <p className="text-gray-500">
          Configurações do sistema e deploy (usuário: {usuario.nome})
        </p>
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => setAba('configuracoes')}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            aba === 'configuracoes'
              ? 'bg-primary text-white'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          {icones.configuracoes} Configurações
        </button>
        <button
          onClick={() => setAba('deploy')}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            aba === 'deploy'
              ? 'bg-success text-white'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          {icones.deploy} Deploy
        </button>
      </div>

      {aba === 'configuracoes' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-6">
          <div>
            <h2 className="font-semibold text-dark flex items-center gap-2 mb-4">
              <Database size={20} /> Banco de Dados Neon
            </h2>
            <div className="space-y-3">
              <div>
                <label className="label">Connection String do Neon</label>
                <textarea
                  className="input font-mono text-sm"
                  rows={3}
                  placeholder="postgresql://usuario:senha@ep-xxx.aws.neon.tech/dbname?sslmode=require"
                  value={conexaoNeon}
                  onChange={(e) => setConexaoNeon(e.target.value)}
                />
                <p className="text-xs text-gray-500 mt-1">
                  Obtenha no Neon Console → Seu projeto → Connection string
                </p>
              </div>
              <button
                onClick={testarConexaoNeon}
                className="flex items-center gap-2 px-4 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-md text-sm font-medium border border-blue-100 transition-colors"
              >
                <Terminal size={16} /> Testar Conexão
              </button>
            </div>
          </div>

          <div>
            <h2 className="font-semibold text-dark flex items-center gap-2 mb-4">
              <Link2 size={20} /> API Logzz.com.br
            </h2>
            <div className="space-y-3">
              <div>
                <label className="label">API Key</label>
                <input
                  type="text"
                  className="input font-mono text-sm"
                  placeholder="Sua API Key do Logzz"
                  value={apiLogzz}
                  onChange={(e) => setApiLogzz(e.target.value)}
                />
                <p className="text-xs text-gray-500 mt-1">
                  Gerencie em: app.logzz.com.br → Configurações → API
                </p>
              </div>
            </div>
          </div>

          <div>
            <h2 className="font-semibold text-dark flex items-center gap-2 mb-4">
              <Shield size={20} /> GitHub Token
            </h2>
            <div className="space-y-3">
              <div>
                <label className="label">Personal Access Token (PAT)</label>
                <input
                  type="password"
                  className="input font-mono text-sm"
                  placeholder="ghp_..."
                  value={tokenGitHub}
                  onChange={(e) => setTokenGitHub(e.target.value)}
                />
                <p className="text-xs text-gray-500 mt-1">
                  Gerado em: github.com → Settings → Developer settings → Personal access tokens
                </p>
              </div>
            </div>
          </div>

          <button onClick={salvarConfig} className="w-full btn-primary">
            Salvar Configurações
          </button>

          {status !== 'idle' && (
            <div className={`p-3 rounded-md ${
              status === 'sucesso' ? 'bg-green-50 border border-green-100 text-green-700' : 'bg-red-50 border border-red-100 text-red-700'
            }`}>
              {mensagem}
            </div>
          )}
        </div>
      )}

      {aba === 'deploy' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center gap-3 mb-6">
            <Rocket size={24} className="text-success" />
            <h2 className="font-semibold text-dark">Deploy no GitHub Pages</h2>
          </div>

          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <p className="text-sm text-gray-600 mb-3">
              O botão abaixo publica o código deste repositório no GitHub Pages.
              O deploy será executado pelo agente local (porta 3233) via Vite proxy.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={fazerDeploy}
                disabled={status !== 'idle'}
                className="flex items-center justify-center gap-2 px-6 py-3 bg-primary text-white rounded-lg hover:bg-primary-dark disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
              >
                {status !== 'idle' ? 'Implantando...' : '🚀 Fazer Deploy Agora'}
              </button>
            </div>
          </div>

          {status !== 'idle' && (
            <div className={`p-4 rounded-lg ${
              status === 'sucesso' ? 'bg-green-50 border border-green-100 text-green-700' : 'bg-red-50 border border-red-100 text-red-700'
            }`}>
              {mensagem}
            </div>
          )}

          <div className="mt-6 pt-6 border-t border-gray-100">
            <h3 className="font-semibold text-dark mb-3">URLs do Sistema</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Site Local:</span>
                <span className="font-mono text-primary">http://localhost:3232</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Deploy Agent:</span>
                <span className="font-mono text-primary">http://127.0.0.1:3233</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">GitHub Pages:</span>
                <span className="font-mono text-primary">https://linkportal.github.io/logzz/</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
