// Catches requests that don't match any route.
export const notFound = (req, res, next) => {
  res.status(404).json({ success: false, error: `Route not found: ${req.originalUrl}` })
}

// Central error handler; keep as the last middleware registered in app.js.
export const errorHandler = (err, req, res, next) => {
  console.error(err.stack)
  res.status(err.statusCode || 500).json({
    success: false,
    error: err.message || 'Internal server error',
  })
}
