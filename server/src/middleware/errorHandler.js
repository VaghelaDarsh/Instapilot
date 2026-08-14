import logger from '../config/logger.js'

// Catches requests that don't match any route.
export const notFound = (req, res, next) => {
  res.status(404).json({ success: false, error: `Route not found: ${req.originalUrl}` })
}

// Central error handler; keep as the last middleware registered in app.js.
export const errorHandler = (err, req, res, next) => {
  const status = err.statusCode || 500
  logger.error({ err, reqId: req.id, status }, err.message)

  // Never leak internal error details (stack traces, Mongo/JWT internals) to clients in production.
  const message = status >= 500 && process.env.NODE_ENV === 'production' ? 'Internal server error' : err.message

  res.status(status).json({ success: false, error: message || 'Internal server error' })
}
