const stats = {
  total: 0,
  byMethod: {},
}

export function requestCounter(req, res, next) {
  stats.total += 1
  stats.byMethod[req.method] = (stats.byMethod[req.method] || 0) + 1
  next()
}

export function getStats(req, res) {
  res.json({
    total: stats.total,
    byMethod: { ...stats.byMethod },
  })
}
