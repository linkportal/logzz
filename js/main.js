// ============================================
// Logzz01 - Aplicação Principal
// ============================================

const App = {
    // Produtos em memória
    produtos: [],

    // Vendas em memória
    vendas: [],

    // Links de afiliado
    links: [],

    // Inicializar aplicação
    init() {
        this.carregarDados();
        this.configurarRoteamento();
        this.renderizar();
    },

    // Carregar dados do localStorage
    carregarDados() {
        this.produtos = JSON.parse(localStorage.getItem(`${CONFIG.app.localStoragePrefix}produtos`) || '[]');
        this.vendas = JSON.parse(localStorage.getItem(`${CONFIG.app.localStoragePrefix}vendas`) || '[]');
        this.links = JSON.parse(localStorage.getItem(`${CONFIG.app.localStoragePrefix}links`) || '[]');

        // Se não houver produtos, inserir exemplos
        if (this.produtos.length === 0) {
            this.produtos = [
                {
                    id: '1',
                    nome: 'Curso Online Marketing Digital',
                    descricao: 'Curso completo de marketing digital para afiliados',
                    preco: 197.00,
                    estoque: 100,
                    categoria: 'Cursos',
                    imagem: 'https://via.placeholder.com/300x200?text=Curso+Marketing',
                    comissao_percentual: 20,
                    produtor_id: 'admin-1'
                },
                {
                    id: '2',
                    nome: 'Ebook Vendas pela Internet',
                    descricao: 'Guia prático para vender produtos online como afiliado',
                    preco: 47.00,
                    estoque: 500,
                    categoria: 'Ebooks',
                    imagem: 'https://via.placeholder.com/300x200?text=Ebook+Vendas',
                    comissao_percentual: 30,
                    produtor_id: 'admin-1'
                },
                {
                    id: '3',
                    nome: 'Ferramenta de Automação',
                    descricao: 'Software para automatizar campanhas de afiliados',
                    preco: 297.00,
                    estoque: 50,
                    categoria: 'Ferramentas',
                    imagem: 'https://via.placeholder.com/300x200?text=Ferramenta',
                    comissao_percentual: 25,
                    produtor_id: 'admin-1'
                }
            ];
            localStorage.setItem(`${CONFIG.app.localStoragePrefix}produtos`, JSON.stringify(this.produtos));
        }
    },

    // Configurar roteamento simples baseado na URL
    configurarRoteamento() {
        const path = window.location.pathname.split('/').pop();

        // Proteger páginas que precisam de login
        const paginasProtegidas = ['dashboard.html', 'produtos.html', 'afiliados.html', 'cadastro-produto.html'];
        const paginasApenasAuth = ['login.html', 'cadastro.html'];

        if (paginasProtegidas.includes(path) && !Auth.isAuthenticated()) {
            window.location.href = 'login.html';
            return;
        }

        if (paginasApenasAuth.includes(path) && Auth.isAuthenticated()) {
            window.location.href = 'dashboard.html';
            return;
        }

        // Redirecionar raiz para dashboard se logado
        if (path === '' || path === 'index.html') {
            if (Auth.isAuthenticated()) {
                window.location.href = 'dashboard.html';
            }
            return;
        }
    },

    // Renderizar página atual
    renderizar() {
        const path = window.location.pathname.split('/').pop();

        // Atualizar nav com usuário logado
        this.atualizarNav();

        if (path === 'dashboard.html') {
            this.renderizarDashboard();
        } else if (path === 'produtos.html') {
            this.renderizarProdutos();
        } else if (path === 'afiliados.html') {
            this.renderizarAfiliados();
        }
    },

    // Atualizar navegação com usuário logado
    atualizarNav() {
        const navLinks = document.querySelector('.nav-links');
        if (!navLinks) return;

        if (Auth.isAuthenticated()) {
            const usuario = Auth.getUsuario();
            let html = `
                <li><a href="dashboard.html">Dashboard</a></li>
                <li><a href="produtos.html">Produtos</a></li>
                <li><a href="afiliados.html">Afiliados</a></li>
                <li><button class="btn-login" onclick="Auth.logout()">Sair (${usuario.nome})</button></li>
            `;
            
            // Admin vê mais opções
            if (Auth.isAdmin()) {
                html = `
                    <li><a href="dashboard.html">Dashboard Admin</a></li>
                    <li><a href="produtos.html">Gerenciar Produtos</a></li>
                    <li><a href="afiliados.html">Gerenciar Afiliados</a></li>
                    <li><button class="btn-login" onclick="Auth.logout()">Sair (${usuario.nome})</button></li>
                `;
            }

            navLinks.innerHTML = html;
        }
    },

    // ============================================
    // DASHBOARD
    // ============================================
    renderizarDashboard() {
        const usuario = Auth.getUsuario();
        const vendasUsuario = this.vendas.filter(v => v.afiliadoId === usuario.id || usuario.tipo === 'admin');
        const produtosUsuario = this.produtos.filter(p => p.produtor_id === usuario.id || usuario.tipo === 'admin');

        const totalVendas = vendasUsuario.reduce((sum, v) => sum + parseFloat(v.valor || 0), 0);
        const totalComissoes = vendasUsuario.reduce((sum, v) => sum + parseFloat(v.comissao_valor || 0), 0);
        const totalClicks = this.links.reduce((sum, l) => sum + l.cliques, 0);

        // Atualizar stats
        const statsHtml = `
            <div class="stat-card">
                <h4>Total Vendas</h4>
                <div class="valor success">R$ ${totalVendas.toFixed(2)}</div>
            </div>
            <div class="stat-card">
                <h4>Minhas Comissões</h4>
                <div class="valor info">R$ ${totalComissoes.toFixed(2)}</div>
            </div>
            <div class="stat-card">
                <h4>Produtos Cadastrados</h4>
                <div class="valor">${produtosUsuario.length}</div>
            </div>
            <div class="stat-card">
                <h4>Total Clicks (Afiliados)</h4>
                <div class="valor warning">${totalClicks}</div>
            </div>
        `;
        const statsContainer = document.getElementById('dashboard-stats');
        if (statsContainer) statsContainer.innerHTML = statsHtml;

        // Tabela de vendas recentes
        const vendasRecentes = vendasUsuario.slice(0, 5);
        const vendasHtml = vendasRecentes.map(v => `
            <tr>
                <td>${v.cliente_nome || 'Cliente'}</td>
                <td>${v.produto_nome || 'Produto'}</td>
                <td>R$ ${parseFloat(v.valor || 0).toFixed(2)}</td>
                <td>R$ ${parseFloat(v.comissao_valor || 0).toFixed(2)}</td>
                <td><span class="badge badge-${v.status || 'pendente'}">${v.status || 'pendente'}</span></td>
                <td>${new Date(v.criado_em).toLocaleDateString('pt-BR')}</td>
            </tr>
        `).join('') || '<tr><td colspan="6" style="text-align:center; color: var(--gray);">Nenhuma venda encontrada</td></tr>';

        const tabelaVendas = document.getElementById('tabela-vendas');
        if (tabelaVendas) tabelaVendas.innerHTML = vendasHtml;

        // Links de afiliado
        const linksUsuario = this.links.filter(l => l.afiliado_id === usuario.id);
        const linksHtml = linksUsuario.map(l => `
            <tr>
                <td><code>${l.codigo_rastreamento}</code></td>
                <td>${l.produto_nome || 'Produto'}</td>
                <td>${l.cliques}</td>
                <td>${l.vendas}</td>
                <td>R$ ${parseFloat(l.comissao_total || 0).toFixed(2)}</td>
                <td>
                    <a href="${l.url_destino}" target="_blank" class="btn-primary" style="padding: 0.4rem 0.8rem; font-size: 0.9rem;">Copiar Link</a>
                </td>
            </tr>
        `).join('') || '<tr><td colspan="6" style="text-align:center; color: var(--gray);">Nenhum link de afiliado</td></tr>';

        const tabelaLinks = document.getElementById('tabela-links');
        if (tabelaLinks) tabelaLinks.innerHTML = linksHtml;

        // Se for produtor, mostrar produtos
        if (Auth.isProdutor()) {
            const secaoProdutos = document.getElementById('secao-produtos-dashboard');
            if (secaoProdutos) {
                secaoProdutos.style.display = 'block';
                const prodHtml = produtosUsuario.map(p => `
                    <tr>
                        <td>${p.nome}</td>
                        <td>R$ ${parseFloat(p.preco || 0).toFixed(2)}</td>
                        <td>${p.estoque}</td>
                        <td>${p.categoria}</td>
                        <td><span class="badge badge-${p.ativo ? 'aprovado' : 'cancelado'}">${p.ativo ? 'Ativo' : 'Inativo'}</span></td>
                    </tr>
                `).join('');
                document.getElementById('tabela-produtos-dash').innerHTML = prodHtml;
            }
        }
    },

    // ============================================
    // PRODUTOS
    // ============================================
    renderizarProdutos() {
        const produtosGrid = document.getElementById('produtos-grid');
        const produtoForm = document.getElementById('produto-form');

        // Renderizar lista de produtos
        if (produtosGrid) {
            const produtosHtml = this.produtos.map(p => `
                <div class="card">
                    <div style="background: #e2e8f0; height: 150px; border-radius: 8px; margin-bottom: 1rem; display: flex; align-items: center; justify-content: center; color: var(--gray);">
                        ${p.imagem ? `<img src="${p.imagem}" style="max-width: 100%; max-height: 100%;">` : 'Imagem'}
                    </div>
                    <h3>${p.nome}</h3>
                    <p>${p.descricao}</p>
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 1rem;">
                        <span><strong>R$ ${parseFloat(p.preco).toFixed(2)}</strong></span>
                        <span>Comissão: ${p.comissao_percentual}%</span>
                    </div>
                    <div style="margin-top: 1rem; display: flex; gap: 0.5rem;">
                        <button class="btn-primary" style="flex: 1; padding: 0.5rem;" onclick="App.obterLink('${p.id}')">Link Afiliado</button>
                        <button class="btn-success" style="flex: 1; padding: 0.5rem;">Comprar</button>
                    </div>
                </div>
            `).join('');
            produtosGrid.innerHTML = produtosHtml;
        }

        // Formulário de cadastro de produto (apenas produtor/admin)
        if (produtoForm && Auth.isProdutor()) {
            produtoForm.style.display = 'block';
            produtoForm.onsubmit = (e) => {
                e.preventDefault();
                const produto = {
                    id: Date.now().toString(),
                    nome: document.getElementById('prod-nome').value,
                    descricao: document.getElementById('prod-desc').value,
                    preco: parseFloat(document.getElementById('prod-preco').value),
                    estoque: parseInt(document.getElementById('prod-estoque').value),
                    categoria: document.getElementById('prod-categoria').value,
                    imagem: document.getElementById('prod-imagem').value || 'https://via.placeholder.com/300x200',
                    comissao_percentual: parseFloat(document.getElementById('prod-comissao').value) || 10,
                    produtor_id: Auth.getUsuario().id,
                    ativo: true,
                    criado_em: new Date().toISOString()
                };

                this.produtos.push(produto);
                localStorage.setItem(`${CONFIG.app.localStoragePrefix}produtos`, JSON.stringify(this.produtos));
                produtoForm.reset();
                this.renderizarProdutos();
                alert('Produto cadastrado com sucesso!');
            };
        } else if (produtoForm) {
            produtoForm.style.display = 'none';
        }
    },

    // ============================================
    // AFILIADOS
    // ============================================
    renderizarAfiliados() {
        const usuario = Auth.getUsuario();
        const linksUsuario = this.links.filter(l => l.afiliado_id === usuario.id);

        const linksHtml = linksUsuario.map(l => `
            <tr>
                <td><code>${l.codigo_rastreamento}</code></td>
                <td>${l.produto_nome || 'Produto'}</td>
                <td>${l.cliques}</td>
                <td>${l.vendas}</td>
                <td>R$ ${parseFloat(l.comissao_total || 0).toFixed(2)}</td>
                <td>
                    <input type="text" value="${l.url_destino}" readonly style="width: 200px; padding: 0.4rem; border: 1px solid #e2e8f0; border-radius: 4px;">
                    <button class="btn-primary" style="padding: 0.4rem 0.8rem; font-size: 0.9rem; margin-left: 0.5rem;">Copiar</button>
                </td>
            </tr>
        `).join('') || '<tr><td colspan="6" style="text-align:center; color: var(--gray);">Nenhum link de afiliado. Cadastre-se como afiliado para gerar links.</td></tr>';

        const tabela = document.getElementById('tabela-afiliados');
        if (tabela) tabela.innerHTML = linksHtml;

        // Se for admin, mostrar todos os afiliados
        if (Auth.isAdmin()) {
            const usuarios = JSON.parse(localStorage.getItem(`${CONFIG.app.localStoragePrefix}usuarios`) || '[]');
            const afiliados = usuarios.filter(u => u.tipo === 'afiliado');
            const adminHtml = afiliados.map(u => {
                const vendasAfi = this.vendas.filter(v => v.afiliadoId === u.id);
                const total = vendasAfi.reduce((sum, v) => sum + parseFloat(v.comissao_valor || 0), 0);
                return `
                    <tr>
                        <td>${u.nome}</td>
                        <td>${u.email}</td>
                        <td>${vendasAfi.length}</td>
                        <td>R$ ${total.toFixed(2)}</td>
                    </tr>
                `;
            }).join('');
            const adminContainer = document.getElementById('admin-afiliados-lista');
            if (adminContainer) {
                adminContainer.style.display = 'block';
                adminContainer.innerHTML = `<table><thead><tr><th>Nome</th><th>Email</th><th>Vendas</th><th>Comissões</th></tr></thead><tbody>${adminHtml}</tbody></table>`;
            }
        }
    },

    // Obter link de afiliado para um produto
    obterLink(produtoId) {
        const produto = this.produtos.find(p => p.id === produtoId);
        if (!produto) return;

        const usuario = Auth.getUsuario();
        if (!usuario || usuario.tipo !== 'afiliado' && !usuario.tipo === 'admin') {
            alert('Você precisa se cadastrar como afiliado para gerar links');
            return;
        }

        // Criar ou obter link existente
        let link = this.links.find(l => l.afiliado_id === usuario.id && l.produto_id === produtoId);
        if (!link) {
            const codigo = `AFL-${usuario.id}-${produtoId}-${Math.random().toString(36).substr(2, 6)}`;
            link = {
                id: Date.now().toString(),
                afiliado_id: usuario.id,
                produto_id: produtoId,
                produto_nome: produto.nome,
                codigo_rastreamento: codigo,
                url_destino: `${window.location.origin}/?ref=${codigo}`,
                cliques: 0,
                vendas: 0,
                comissao_total: 0,
                ativo: true,
                criado_em: new Date().toISOString()
            };
            this.links.push(link);
            localStorage.setItem(`${CONFIG.app.localStoragePrefix}links`, JSON.stringify(this.links));
        }

        // Copiar link para área de transferência
        navigator.clipboard.writeText(link.url_destino).then(() => {
            alert(`Link copiado!\n${link.url_destino}`);
        });
    },

    // Simular venda (para demonstração)
    simularVenda(produtoId, afiliadoId) {
        const produto = this.produtos.find(p => p.id === produtoId);
        if (!produto) return null;

        const comissao = (parseFloat(produto.preco) * parseFloat(produto.comissao_percentual)) / 100;
        const venda = {
            id: Date.now().toString(),
            produto_id: produtoId,
            produto_nome: produto.nome,
            afiliado_id: afiliadoId,
            cliente_nome: 'Cliente Demo',
            cliente_email: 'cliente@demo.com',
            valor: produto.preco,
            comissao_valor: comissao,
            status: 'aprovado',
            metodo_pagamento: 'Cartão de Crédito',
            transacao_id: `TXN-${Date.now()}`,
            criado_em: new Date().toISOString()
        };

        this.vendas.push(venda);
        localStorage.setItem(`${CONFIG.app.localStoragePrefix}vendas`, JSON.stringify(this.vendas));

        // Atualizar link de afiliado
        const link = this.links.find(l => l.afiliado_id === afiliadoId && l.produto_id === produtoId);
        if (link) {
            link.vendas += 1;
            link.comissao_total = parseFloat((parseFloat(link.comissao_total || 0) + comissao).toFixed(2));
            localStorage.setItem(`${CONFIG.app.localStoragePrefix}links`, JSON.stringify(this.links));
        }

        return venda;
    }
};

// Inicializar aplicação quando o DOM estiver pronto
document.addEventListener('DOMContentLoaded', () => {
    App.init();
});

if (typeof module !== 'undefined' && module.exports) {
    module.exports = App;
}