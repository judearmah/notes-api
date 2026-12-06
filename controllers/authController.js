import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import User from '../models/User.js'

const SALT_ROUNDS = 10
const MIN_PASSWORD_LENGTH = 6
const MONGO_DUPLICATE_KEY_CODE = 11000
const TOKEN_EXPIRY = '1h'

function normalizeEmail(email) {
  return typeof email === 'string' ? email.trim().toLowerCase() : ''
}

export async function register(req, res, next) {
  try {
    const { email, password } = req.body ?? {}
    const normalizedEmail = normalizeEmail(email)

    if (!normalizedEmail || !normalizedEmail.includes('@')) {
      return res.status(400).json({ error: 'A valid email is required.' })
    }
    if (typeof password !== 'string' || password.length < MIN_PASSWORD_LENGTH) {
      return res.status(400).json({
        error: `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`,
      })
    }

    const existing = await User.findOne({ email: normalizedEmail })
    if (existing) {
      return res
        .status(409)
        .json({ error: 'An account with this email already exists.' })
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS)
    const user = await User.create({
      email: normalizedEmail,
      passwordHash,
    })

    res.status(201).json({ id: user._id, email: user.email })
  } catch (err) {
    if (err.code === MONGO_DUPLICATE_KEY_CODE) {
      return res
        .status(409)
        .json({ error: 'An account with this email already exists.' })
    }
    next(err)
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body ?? {}
    const normalizedEmail = normalizeEmail(email)

    if (!normalizedEmail || typeof password !== 'string' || !password) {
      return res.status(401).json({ error: 'Invalid email or password.' })
    }

    const user = await User.findOne({ email: normalizedEmail })
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' })
    }

    const passwordMatches = await bcrypt.compare(password, user.passwordHash)
    if (!passwordMatches) {
      return res.status(401).json({ error: 'Invalid email or password.' })
    }

    const token = jwt.sign(
      { id: user._id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: TOKEN_EXPIRY }
    )

    res.json({ token })
  } catch (err) {
    next(err)
  }
}

export async function getMe(req, res, next) {
  try {
    const user = await User.findById(req.user.id).select('-passwordHash')
    if (!user) {
      return res.status(404).json({ error: 'User not found.' })
    }
    res.json({ id: user._id, email: user.email })
  } catch (err) {
    next(err)
  }
}
