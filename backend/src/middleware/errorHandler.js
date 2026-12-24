function errorHandler(err, _req, res, _next) {
  const status = err.statusCode || err.status || 500;
  console.error('[API Error]', err.message);
  res.status(status).json({
    error: err.message || 'Terjadi kesalahan internal pada server',
    status,
  });
}

function notFoundHandler(_req, res) {
  res.status(404).json({
    error: 'Endpoint tidak ditemukan',
    status: 404,
  });
}

module.exports = {
  errorHandler,
  notFoundHandler,
};
