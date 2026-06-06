/**
 * Centralized Error Handler Middleware
 * Ensures consistent error response shape and prevents raw leakage in production.
 */
export function errorHandler(err, req, res, next) {
  const statusCode = err.statusCode || 500;
  const errorCode = err.code || 'INTERNAL_SERVER_ERROR';
  
  console.error(`[${errorCode}] ${err.message}`);

  res.status(statusCode).json({
    success: false,
    message: statusCode === 500 && process.env.NODE_ENV === 'production' 
      ? 'An unexpected error occurred' 
      : err.message,
    code: errorCode,
    ...(process.env.NODE_ENV !== 'production' && { stack: err.stack })
  });
}

export function notFound(req, res) {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found`,
    code: 'ROUTE_NOT_FOUND'
  });
}
