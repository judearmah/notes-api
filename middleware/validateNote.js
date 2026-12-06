export const MIN_TITLE_LENGTH = 3

export function validateNote(req, res, next) {
  const { title } = req.body ?? {}

  if (typeof title !== 'string' || title.trim().length < MIN_TITLE_LENGTH) {
    return res.status(400).json({
      error: `Title is required and must be at least ${MIN_TITLE_LENGTH} characters.`,
    })
  }

  next()
}
