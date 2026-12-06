export function checkOwner(req, res, next) {
  if (!req.note) {
    return res.status(404).json({ error: 'Note not found' })
  }

  const ownerId = req.note.ownerId?._id ?? req.note.ownerId
  if (String(ownerId) !== String(req.user.id)) {
    return res
      .status(403)
      .json({ error: 'Forbidden: you do not own this note.' })
  }

  next()
}
