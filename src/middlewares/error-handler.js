export function notFound(req, res) { res.status(404).json({ status: "error", message: `Ruta no encontrada: ${req.method} ${req.originalUrl}` }); }
export function errorHandler(error, _req, res, _next) {
  let status = error.status || 500;
  if (error.name === "CastError" || error.name === "ValidationError") status = 400;
  if (error.code === 11000) status = 409;
  res.status(status).json({ status: "error", message: status === 500 ? "Error interno del servidor" : error.message });
}
