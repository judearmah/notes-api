import express from 'express'
import cors from 'cors'
import mongoose from 'mongoose'
import authRouter from './routes/auth.js'
import notesRouter from './routes/notes.js'
import tagsRouter from './routes/tags.js'
import { logger } from './middleware/logger.js'
import { requestCounter, getStats } from './middleware/requestCounter.js'
import { requireDb } from './middleware/requireDb.js'
import { notFound, errorHandler } from './middleware/errorHandlers.js'

const app = express()
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173'
const MONGO_CONNECTED_STATE = 1

app.use(cors({ origin: CLIENT_URL }), logger, requestCounter, express.json())

app.get('/health', (_req, res) => {
  const readyState = mongoose.connection.readyState
  const isConnected = readyState === MONGO_CONNECTED_STATE
  res.status(isConnected ? 200 : 503).json({
    status: isConnected ? 'ok' : 'error',
    db: isConnected ? 'connected' : 'disconnected',
    readyState,
  })
})
app.get('/stats', getStats)
app.use(requireDb)
app.use('/auth', authRouter)
app.use('/notes', notesRouter)
app.use('/tags', tagsRouter)

app.use(notFound, errorHandler)

export default app
