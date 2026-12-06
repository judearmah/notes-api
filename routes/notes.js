import { Router } from 'express'
import {
  getAllNotes,
  getMyNotes,
  getNoteById,
  createNote,
  updateNote,
  togglePinNote,
  deleteNote,
} from '../controllers/notesController.js'
import { validateNote } from '../middleware/validateNote.js'
import { findNote } from '../middleware/findNote.js'
import { requireAuth } from '../middleware/requireAuth.js'
import { checkOwner } from '../middleware/checkOwner.js'

const router = Router()

router.get('/', getAllNotes)
router.get('/mine', requireAuth, getMyNotes)
router.get('/:id', findNote, getNoteById)
router.post('/', requireAuth, validateNote, createNote)
router.patch('/:id/pin', requireAuth, findNote, checkOwner, togglePinNote)
router.patch('/:id', requireAuth, findNote, checkOwner, updateNote)
router.delete('/:id', requireAuth, findNote, checkOwner, deleteNote)

export default router
