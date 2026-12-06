import mongoose from 'mongoose'
import Note from '../models/Note.js'

export async function findNote(req, res, next) {
  try {
    const { id } = req.params

    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ error: 'Note not found' })
    }

    const note = await Note.findById(id)
    if (!note) {
      return res.status(404).json({ error: 'Note not found' })
    }

    req.note = note
    next()
  } catch (err) {
    next(err)
  }
}
