module.exports = {
  apps: [{
    name: 'logzz01',
    script: './node_modules/vite/bin/vite.js',
    args: '--host 0.0.0.0 --port 3232',
    cwd: __dirname,
    interpreter: 'node',
    autorestart: true,
    max_restarts: 10,
    env: {
      NODE_ENV: 'production',
      PORT: 3232
    }
  }]
};
