module.exports = {
  apps: [
    {
      name: "luxe-backend",
      cwd: "D:\\website for tamim\\backend",
      script: "D:\\website for tamim\\node_modules\\@nestjs\\cli\\bin\\nest.js",
      args: "start --webpack",
      interpreter: "node",
      watch: false,
      autorestart: true,
      max_restarts: 50,
      restart_delay: 5000,
      env: {
        NODE_ENV: "development",
      },
    },
  ],
};
