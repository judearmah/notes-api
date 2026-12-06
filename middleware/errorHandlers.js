export function notFound(req, res) {
  res
    .status(404)
    .json({ error: `Route not found: ${req.method} ${req.originalUrl}` })
}

export function errorHandler(err, req, res, _next) {
  console.error(
    `[error] ${req.method} ${req.originalUrl}:`,
    err.stack || err.message || err
  )

  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors || {}).map((e) => e.message)
    return res
      .status(400)
      .json({ error: messages.join(', ') || 'Validation failed.' })
  }

  if (err.name === 'CastError') {
    return res
      .status(400)
      .json({ error: `Invalid ${err.path || 'id'} format.` })
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'Field'
    return res.status(409).json({ error: `${field} already exists.` })
  }

  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    return res.status(401).json({ error: 'Invalid or expired token.' })
  }

  if (
    err.type === 'entity.parse.failed' ||
    (err instanceof SyntaxError && err.status === 400)
  ) {
    return res.status(400).json({ error: 'Invalid JSON in request body.' })
  }

  const status = err.status || err.statusCode || 500
  if (status >= 500 && process.env.NODE_ENV === 'production') {
    return res.status(status).json({
      error: 'Something went wrong on our end. Please try again later.',
    })
  }

  return res
    .status(status)
    .json({ error: err.message || 'Internal server error.' })
}
