const { createProxyMiddleware } = require('http-proxy-middleware');

module.exports = function setupProxy(app) {
  app.use(
    '/api',
    createProxyMiddleware({
      target: process.env.MEDIA_API_PROXY || 'http://127.0.0.1:3851',
      changeOrigin: true,
    })
  );
};
