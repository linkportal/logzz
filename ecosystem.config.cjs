module.exports = {
  apps: [
    {
      name: 'logzz01',
      script: 'npm',
      args: 'run dev',
      cwd: __dirname,
      autorestart: true,
      watch: false,
      env: {
        PORT: 3232,
      },
    },
    {
      name: 'logzz01-deploy-agent',
      script: 'node',
      args: 'scripts/deploy-agent.cjs',
      cwd: __dirname,
      autorestart: true,
      watch: false,
      env: {
        DEPLOY_PORT: 3233,
      },
    },
  ],
};
