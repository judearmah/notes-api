import mongoose from 'mongoose'
import Note from '../models/Note.js'
import { MIN_TITLE_LENGTH } from '../middleware/validateNote.js'

const PAGE_LIMIT = 5
const NOTE_SORT = { pinned: -1, createdAt: -1 }
const NOTE_POPULATE = [
  { path: 'owner', select: 'email' },
  { path: 'tags', select: 'name' },
]

function populateNote(note) {
  return note.populate(NOTE_POPULATE)
}

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function buildNotesFilter(query, extraFilter = {}) {
  const { pinned, search, q, tag } = query
  const filter = { ...extraFilter }

  if (pinned === 'true') {
    filter.pinned = true
  } else if (pinned === 'false') {
    filter.pinned = false
  }

  if (typeof search === 'string' && search.trim() !== '') {
    filter.title = new RegExp(escapeRegex(search.trim()), 'i')
  } else if (typeof q === 'string' && q.trim() !== '') {
    const pattern = new RegExp(escapeRegex(q.trim()), 'i')
    filter.$or = [{ title: pattern }, { body: pattern }, { category: pattern }]
  }

  if (typeof tag === 'string' && tag.trim() !== '') {
    const trimmedTag = tag.trim()
    if (!mongoose.isValidObjectId(trimmedTag)) {
      return { filter, invalidTag: true }
    }
    filter.tags = trimmedTag
  }

  return { filter, invalidTag: false }
}

function sanitizeTags(tags) {
  if (!Array.isArray(tags)) return []
  return [
    ...new Set(
      tags
        .map((id) => String(id).trim())
        .filter((id) => mongoose.isValidObjectId(id))
    ),
  ]
}

async function paginateNotes(filter, rawPage) {
  const page = Math.max(1, Number.parseInt(rawPage, 10) || 1)
  const skip = (page - 1) * PAGE_LIMIT

  const [notes, total] = await Promise.all([
    Note.find(filter)
      .populate(NOTE_POPULATE)
      .sort(NOTE_SORT)
      .skip(skip)
      .limit(PAGE_LIMIT),
    Note.countDocuments(filter),
  ])

  return {
    notes,
    page,
    pages: Math.ceil(total / PAGE_LIMIT),
    total,
  }
}

async function queryNotes(query, extraFilter = {}) {
  const { filter, invalidTag } = buildNotesFilter(query, extraFilter)
  const hasPage = query.page !== undefined

  if (invalidTag) {
    return hasPage ? { notes: [], page: 1, pages: 0, total: 0 } : []
  }

  if (hasPage) {
    return paginateNotes(filter, query.page)
  }

  return Note.find(filter).populate(NOTE_POPULATE).sort(NOTE_SORT)
}

export async function getAllNotes(req, res, next) {
  try {
    const result = await queryNotes(req.query)
    res.json(result)
  } catch (err) {
    next(err)
  }
}

export async function getMyNotes(req, res, next) {
  try {
    const result = await queryNotes(req.query, { ownerId: req.user.id })
    res.json(result)
  } catch (err) {
    next(err)
  }
}

export async function getNoteById(req, res, next) {
  try {
    await populateNote(req.note)
    res.json(req.note)
  } catch (err) {
    next(err)
  }
}

export async function createNote(req, res, next) {
  try {
    const { title, body = '', pinned = false, category, tags } = req.body ?? {}

    const newNote = await Note.create({
      title: title.trim(),
      body: typeof body === 'string' ? body.trim() : '',
      pinned: Boolean(pinned),
      ownerId: req.user.id,
      tags: sanitizeTags(tags),
      ...(typeof category === 'string' && category.trim() !== ''
        ? { category: category.trim() }
        : {}),
    })

    await populateNote(newNote)

    res.status(201).json(newNote)
  } catch (err) {
    next(err)
  }
}

function applyNoteUpdates(note, updates) {
  const { title, body, pinned, category, tags } = updates

  if (title !== undefined) {
    if (typeof title !== 'string' || title.trim().length < MIN_TITLE_LENGTH) {
      return `Title must be at least ${MIN_TITLE_LENGTH} characters.`
    }
    note.title = title.trim()
  }

  if (body !== undefined) {
    note.body = typeof body === 'string' ? body.trim() : ''
  }

  if (pinned !== undefined) {
    note.pinned = Boolean(pinned)
  }

  if (
    category !== undefined &&
    typeof category === 'string' &&
    category.trim() !== ''
  ) {
    note.category = category.trim()
  }

  if (tags !== undefined) {
    note.tags = sanitizeTags(tags)
  }

  return null
}

export async function updateNote(req, res, next) {
  try {
    const note = req.note
    const validationError = applyNoteUpdates(note, req.body ?? {})
    if (validationError) {
      return res.status(400).json({ error: validationError })
    }

    await note.save()
    await populateNote(note)

    res.json(note)
  } catch (err) {
    next(err)
  }
}

export async function togglePinNote(req, res, next) {
  try {
    req.note.pinned = !req.note.pinned
    await req.note.save()
    await populateNote(req.note)
    res.json(req.note)
  } catch (err) {
    next(err)
  }
}

export async function deleteNote(req, res, next) {
  try {
    await req.note.deleteOne()
    res.status(204).send()
  } catch (err) {
    next(err)
  }
}
