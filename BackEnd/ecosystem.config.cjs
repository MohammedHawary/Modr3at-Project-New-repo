module.exports = {
  apps: [
    {
      name: "manzomet-modr3at",
      cwd: "D:/Projects/manzomet-modr3at",
      script: "bun",
      args: "run start",
      interpreter: "none",
      autorestart: true,
      watch: false,
      max_restarts: 10,
    },
  ],
};
