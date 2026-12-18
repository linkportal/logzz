import { useState, useEffect } from 'react';
import {
  Shield,
  Database,
  Link2,
  Settings,
  Rocket,
  Terminal,
  Download,
  Upload,
  Save,
  Zap,
  Clock,
  Package,
  HardDrive,
} from 'lucide-react';

export default function Admin() {
  const [aba, setAba] = useState<'configuracoes' | 'deploy' | 'backup'>('configuracoes');
  const [tokenGitHub, setTokenGitHub] = useState('');
  const [conexaoNeon, setConexaoNeon] = useState('');
  const [apiLogzz, setApiLogzz] = useState('');
  const [status, setStatus] = useState<'idle' | 'sucesso' | 'erro'>('idle');
  const [mensagem, setMensagem] = useState('');
  const [backups, setBackups] = useState({ codigo: [], banco: [] });
  [carregandoBackups, setCarregandoBackups] = useState(false);

  const usuario = JSON.parse(localStorage.getItem('logzz01_usuario') || '{}');

  // Carregar valores salvos no localStorage (simulação de secrets)
  useEffect(() => {
    setTokenGitHub(localStorage.getItem('logzz01_github_token') || '');
    setConexaoNeon(localStorage.getItem('logzz01_neon_string') || '');
    setApiLogzz(localStorage.getItem('logzz01_api_key') || '');
    listarBackups();
  }, []);

  // Listar backups disponíveis
  async function listarBackups() {
    setCarregandoBackups(true);
    try {
      const resposta = await fetch('/backup-api/backup/listar', {
        headers: { 'x-deploy-token': localStorage.getItem('logzz01_github_token') || '' },
      });
      if (resposta.ok) {
        const dados = await resposta.json();
        setBackups(dados);
      }
    } catch (erro) {
      // Backup service pode não estar rodando localmente
      console.warn('Backup service não disponível:', erro);
    } finally {
      setCarregandoBackups(false);
    }
  }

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

    setTimeout(() => {
      setStatus('sucesso');
      setMensagem('Conexão com Neon testada com sucesso! (modo demo)');
    }, 1500);
  };

  // Criar backup de código
  const criarBackupCodigo = async () => {
    setStatus('idle');
    setMensagem('Criando backup do código...');

    try {
      const resposta = await fetch('/backup-api/backup/codigo/criar', {
        method: 'POST',
        headers: {
          'x-deploy-token': localStorage.getItem('logzz01_github_token') || '',
        },
      });

      const resultado = await resposta.json();

      if (resposta.ok) {
        setStatus('sucesso');
        setMensagem(`Backup do código criado: ${resultado.arquivo} (${resultado.totalArquivos} arquivos)`);
        listarBackups();
      } else {
        setStatus('erro');
        setMensagem(resultado.erro || 'Erro ao criar backup do código');
      }
    } catch (erro: any) {
      setStatus('erro');
      setMensagem(`Erro de conexão: ${erro.message}`);
    }
  };

  // Criar backup de banco
  const criarBackupBanco = async () => {
    setStatus('idle');
    setMensagem('Criando backup do banco de dados...');

    try {
      const resposta = await fetch('/backup-api/backup/banco/criar', {
        method: 'POST',
        headers: {
          'x-deploy-token': localStorage.getItem('logzz01_github_token') || '',
        },
      });

      const resultado = await resposta.json();

      if (resposta.ok) {
        setStatus('sucesso');
        setMensagem(`Backup do banco criado: ${resultado.arquivo}`);
        listarBackups();
      } else {
        setStatus('erro');
        setMensagem(resultado.erro || 'Erro ao criar backup do banco');
      }
    } catch (erro: any) {
      setStatus('erro');
      setMensagem(`Erro de conexão: ${erro.message}`);
    }
  };

  // Download de backup
  const downloadBackup = (tipo: 'codigo' | 'banco', nome: string) => {
    const token = localStorage.getItem('logzz01_github_token') || '';
    const url = `/backup-api/backup/${tipo}/download?nome=${nome}`;
    const link = document.createElement('a');
    link.href = url;
    link.headers = { 'x-deploy-token': token };
    // Injetar token via fetch para download com auth
    fetch(url, { headers: { 'x-deploy-token': token } })
      .then((r) => r.blob())
      .then((blob) => {
        const urlDownload = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = urlDownload;
        a.download = nome;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(urlDownload);
        document.body.removeChild(a);
      })
      .catch((erro) => {
        setStatus('erro');
        setMensagem(`Erro ao baixar backup: ${erro.message}`);
      });
  };

  const formatarTamanho = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatarData = (iso: string) => {
    return new Date(iso).toLocaleString('pt-BR');
  };

  const icones = {
    configuracoes: <Settings size={20} />,
    deploy: <Rocket size={20} />,
    backup: <HardDrive size={20} />,
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-dark">Painel Administrativo</h1>
        <p className="text-gray-500">
          Configurações, deploy e backup do sistema (usuário: {usuario.nome})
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
        <button
          onClick={() => setAba('backup')}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            aba === 'backup'
              ? 'bg-secondary text-white'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          {icones.backup} Backup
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
                <span className="text-gray-600">Rede Local:</span>
                <span className="font-mono text-primary">http://192.168.15.10:3232</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Deploy Agent:</span>
                <span className="font-mono text-primary">http://127.0.0.1:3233</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Backup Service:</span>
                <span className="font-mono text-primary">http://127.0.0.1:3234</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">GitHub Pages:</span>
                <span className="font-mono text-primary">https://linkportal.github.io/logzz/</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {aba === 'backup' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center gap-3 mb-6">
            <HardDrive size={24} className="text-secondary" />
            <h2 className="font-semibold text-dark">Backup do Código e Banco</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            {/* Backup Código */}
            <div className="card">
              <h3 className="font-semibold text-dark mb-4">Backup do Código</h3>
              <p className="text-sm text-gray-500 mb-4">
                Compacta todos os arquivos do projeto em um ZIP para download.
              </p>
              <div className="flex gap-2">
                <button
                  onClick={criarBackupCodigo}
                  disabled={status !== 'idle'}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-secondary text-white rounded-lg hover:bg-secondary-dark disabled:opacity-50 transition-colors font-medium"
                >
                  {status !== 'idle' ? 'Criando...' : <Download size={18} /> Criar Backup}
                </button>
                {backups.codigo.length > 0 && (
                  <button
                    onClick={() => downloadBackup('codigo', backups.codigo[0].nome)}
                    className="flex items-center gap-2 px-4 py-3 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors font-medium text-sm"
                  >
                    <Download size={18} /> Baixar Último
                  </button>
                )}
              </div>
            </div>

            {/* Backup Banco */}
            <div className="card">
              <h3 className="font-semibold text-dark mb-4">Backup do Banco de Dados</h3>
              <p className="text-sm text-gray-500 mb-4">
                Exporta dados dos usuários, produtos, vendas e links de afiliado em JSON.
              </p>
              <div className="flex gap-2">
                <button
                  onClick={criarBackupBanco}
                  disabled={status !== 'idle'}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-secondary text-white rounded-lg hover:bg-secondary-dark disabled:opacity-50 transition-colors font-medium"
                >
                  {status !== 'idle' ? 'Criando...' : <Save size={18} /> Criar Backup}
                </button>
                {backups.banco.length > 0 && (
                  <button
                    onClick={() => downloadBackup('banco', backups.banco[0].nome)}
                    className="flex items-center gap-2 px-4 py-3 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors font-medium text-sm"
                  >
                    <Download size={18} /> Baixar Último
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Lista de backups disponíveis */}
          <div className="space-y-4">
            <h3 className="font-semibold text-dark">Backups Disponíveis</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {backups.codigo.length > 0 ? (
                <>
                  <div className="card">
                    <h4 className="font-medium text-dark mb-2">Código</h4>
                    <ul className="space-y-2">
                      {backups.codigo.map((b) => (
                        <li key={b.nome} className="flex justify-between items-center p-2 bg-gray-50 rounded border border-gray-100">
                          <div>
                            <span className="text-sm text-gray-600 truncate max-w-[200px] block">{b.nome}</span>
                            <span className="text-xs text-gray-400">{formatarTamanho(b.tamanho)} • {formatarData(b.data)}</span>
                          </div>
                          <button
                            onClick={() => downloadBackup('codigo', b.nome)}
                            className="text-sm text-primary hover:text-primary-dark underline"
                          >
                            Baixar
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                </>
              ) : (
                <div className="card">
                  <h4 className="font-medium text-dark mb-2">Código</h4>
                  <p className="text-sm text-gray-500">Nenhum backup disponível</p>
                </div>
              )}

              {backups.banco.length > 0 ? (
                <>
                  <div className="card">
                    <h4 className="font-medium text-dark mb-2">Banco de Dados</h4>
                    <ul className="space-y-2">
                      {backups.banco.map((b) => (
                        <li key={b.nome} className="flex justify-between items-center p-2 bg-gray-50 rounded border border-gray-100">
                          <div>
                            <span className="text-sm text-gray-600 truncate max-w-[200px] block">{b.nome}</span>
                            <span className="text-xs text-gray-400">{formatarTamanho(b.tamanho)} • {formatarData(b.data)}</span>
                          </div>
                          <button
                            onClick={() => downloadBackup('banco', b.nome)}
                            className="text-sm text-primary hover:text-primary-dark underline"
                          >
                            Baixar
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                </>
              ) : (
                <div className="card">
                  <h4 className="font-medium text-dark mb-2">Banco de Dados</h4>
                  <p className="text-sm text-gray-500">Nenhum backup disponível</p>
                </div>
              )}
            </div>
          </div>

          {status !== 'idle' && (
            <div className={`p-3 rounded-md ${
              status === 'sucesso' ? 'bg-green-50 border border-green-100 text-green-700' : 'bg-red-50 border border-red-100 text-red-700'
            } mt-4`}>
              {mensagem}
            </div>
          )}

          <div className="mt-6 pt-6 border-t border-gray-100">
            <h4 className="font-semibold text-dark mb-3">Como restaurar</h4>
            <ul className="text-sm text-gray-600 space-y-2 list-disc pl-5">
              <li><strong>Código:</strong> Extraia o ZIP sobre a pasta do projeto e faça commit/push.</li>
              <li><strong>Banco:</strong> Importe o arquivo JSON no Neon SQL Editor ou use os dados para recriar os registros.</li>
              <li><strong>Neon SQL:</strong> Cada backup de banco inclui o schema SQL completo para recriar as tabelas.</li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
