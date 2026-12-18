// ============================================
// Logzz01 - Configuração do Sistema
// ============================================

const CONFIG = {
    // API Logzz.com.br (sua chave fornecida)
    logzz: {
        apiKey: '257218|mleurLG8YOYfRolBc8nPcCUbEsNrdEHhL04fqNqX4b03b333',
        apiUrl: 'https://api.logzz.com.br/v1', // Ajuste se houver URL diferente
        timeout: 10000
    },

    // Banco de dados Neon (preencha com seus dados)
    neon: {
        connectionString: '', // Cole aqui: postgresql://user:pass@ep-xxx.aws.neon.tech/dbname?sslmode=require
        databaseName: 'logzz',
        sslmode: 'require'
    },

    // GitHub Pages
    github: {
        repo: 'linkportal/logzz',
        pagesUrl: 'https://linkportal.github.io/logzz'
    },

    // Configurações do app
    app: {
        name: 'Logzz01',
        version: '1.0.0',
        moeda: 'BRL',
        localStoragePrefix: 'logzz01_'
    }
};

// ============================================
// Funções auxiliares de configuração
// ============================================

function getLogzzHeaders() {
    return {
        'Authorization': `Bearer ${CONFIG.logzz.apiKey}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json'
    };
}

function getNeonConfig() {
    return {
        connectionString: CONFIG.neon.connectionString,
        databaseName: CONFIG.neon.databaseName,
        sslmode: CONFIG.neon.sslmode
    };
}

// Exportar para uso em outros arquivos (se usando módulos)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CONFIG;
}