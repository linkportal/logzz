// ============================================
// Logzz01 - Integração com API Logzz.com.br
// ============================================

// ⚠️ Segurança: Esta chave foi compartilhada no chat.
// Gere uma nova em https://app.logzz.com.br → Configurações → API

export const LOGZZ_CONFIG = {
  apiKey: '257218|mleurLG8YOYfRolBc8nPcCUbEsNrdEHhL04fqNqX4b03b333',
  apiUrl: 'https://api.logzz.com.br/v1',
  timeout: 10000,
};

export function getLogzzHeaders() {
  return {
    Authorization: `Bearer ${LOGZZ_CONFIG.apiKey}`,
    'Content-Type': 'application/json',
    Accept: 'application/json',
  };
}

export const LogzzAPI = {
  async request(endpoint: string, method = 'GET', body: any = null) {
    const url = `${LOGZZ_CONFIG.apiUrl}${endpoint}`;
    const options: RequestInit = {
      method,
      headers: getLogzzHeaders(),
    };
    if (body) options.body = JSON.stringify(body);

    try {
      const response = await fetch(url, options);
      if (!response.ok) throw new Error(`API Logzz: ${response.status}`);
      return await response.json();
    } catch (error) {
      console.error('Erro API Logzz:', error);
      throw error;
    }
  },

  async listarProdutos() {
    return this.request('/produtos');
  },

  async obterProduto(id: string) {
    return this.request(`/produtos/${id}`);
  },

  async criarProduto(produto: any) {
    return this.request('/produtos', 'POST', produto);
  },

  async atualizarProduto(id: string, produto: any) {
    return this.request(`/produtos/${id}`, 'PUT', produto);
  },

  async obterComissoes(afiliadoId: string) {
    return this.request(`/afiliados/${afiliadoId}/comissoes`);
  },
};

export default LogzzAPI;
