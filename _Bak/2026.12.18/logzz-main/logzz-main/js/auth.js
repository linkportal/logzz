// ============================================
// Logzz01 - Autenticação
// ============================================

const Auth = {
    // Usuário logado atualmente
    usuario: null,

    // Inicializar auth (verificar se há usuário salvo)
    init() {
        const saved = localStorage.getItem(`${CONFIG.app.localStoragePrefix}usuario`);
        if (saved) {
            this.usuario = JSON.parse(saved);
        }
        return this.usuario;
    },

    // Login
    async login(email, senha) {
        // Em produção, isso chamaria o backend que valida com Neon
        // Por enquanto, simula login com usuários pré-cadastrados
        
        const usuarios = JSON.parse(localStorage.getItem(`${CONFIG.app.localStoragePrefix}usuarios`) || '[]');
        const usuario = usuarios.find(u => u.email === email);

        if (!usuario) {
            throw new Error('Usuário não encontrado');
        }

        // Em produção, verificar senha_hash com bcrypt
        if (usuario.senha !== senha) {
            throw new Error('Senha incorreta');
        }

        this.usuario = {
            id: usuario.id,
            nome: usuario.nome,
            email: usuario.email,
            tipo: usuario.tipo
        };

        localStorage.setItem(`${CONFIG.app.localStoragePrefix}usuario`, JSON.stringify(this.usuario));
        return this.usuario;
    },

    // Logout
    logout() {
        this.usuario = null;
        localStorage.removeItem(`${CONFIG.app.localStoragePrefix}usuario`);
        window.location.href = 'login.html';
    },

    // Verificar se está logado
    isAuthenticated() {
        return !!this.usuario;
    },

    // Verificar tipo de usuário
    isTipo(tipo) {
        return this.usuario && this.usuario.tipo === tipo;
    },

    // Verificar se é admin
    isAdmin() {
        return this.isTipo('admin');
    },

    // Verificar se é produtor ou admin
    isProdutor() {
        return this.isTipo('produtor') || this.isAdmin();
    },

    // Verificar se é afiliado
    isAfiliado() {
        return this.isTipo('afiliado') || this.isAdmin();
    },

    // Registrar novo usuário
    async cadastrar(dados) {
        const usuarios = JSON.parse(localStorage.getItem(`${CONFIG.app.localStoragePrefix}usuarios`) || '[]');

        if (usuarios.find(u => u.email === dados.email)) {
            throw new Error('E-mail já cadastrado');
        }

        const novoUsuario = {
            id: Date.now().toString(),
            nome: dados.nome,
            email: dados.email,
            senha: dados.senha, // Em produção, usar hash
            tipo: dados.tipo,
            cpf_cnpj: dados.cpf_cnpj || '',
            telefone: dados.telefone || '',
            cidade: dados.cidade || '',
            estado: dados.estado || '',
            ativo: true,
            criado_em: new Date().toISOString()
        };

        usuarios.push(novoUsuario);
        localStorage.setItem(`${CONFIG.app.localStoragePrefix}usuarios`, JSON.stringify(usuarios));

        // Criar link de afiliado se for afiliado
        if (dados.tipo === 'afiliado') {
            const links = JSON.parse(localStorage.getItem(`${CONFIG.app.localStoragePrefix}links`) || '[]');
            const codigo = `AFL-${novoUsuario.id}-${Math.random().toString(36).substr(2, 8)}`;
            links.push({
                id: Date.now().toString(),
                afiliado_id: novoUsuario.id,
                codigo_rastreamento: codigo,
                url_destino: `${CONFIG.github.pagesUrl}/?ref=${codigo}`,
                cliques: 0,
                vendas: 0,
                comissao_total: 0,
                ativo: true,
                criado_em: new Date().toISOString()
            });
            localStorage.setItem(`${CONFIG.app.localStoragePrefix}links`, JSON.stringify(links));
        }

        return novoUsuario;
    },

    // Obter usuário logado
    getUsuario() {
        return this.usuario;
    }
};

// Inicializar auth ao carregar
Auth.init();

if (typeof module !== 'undefined' && module.exports) {
    module.exports = Auth;
}