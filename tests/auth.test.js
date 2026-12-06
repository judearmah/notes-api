import { describe, it, expect } from 'vitest'
import request from 'supertest'
import app from '../app.js'

describe('Auth API', () => {
  it('registers a new user (201)', async () => {
    const res = await request(app)
      .post('/auth/register')
      .send({ email: 'alice@example.com', password: 'password123' })

    expect(res.status).toBe(201)
    expect(res.body).toHaveProperty('id')
    expect(res.body.email).toBe('alice@example.com')
  })

  it('rejects a repeated email on register (409)', async () => {
    await request(app)
      .post('/auth/register')
      .send({ email: 'alice@example.com', password: 'password123' })

    const res = await request(app)
      .post('/auth/register')
      .send({ email: 'alice@example.com', password: 'password123' })

    expect(res.status).toBe(409)
    expect(res.body.error).toMatch(/already exists/i)
  })

  it('rejects wrong password on login (401)', async () => {
    await request(app)
      .post('/auth/register')
      .send({ email: 'alice@example.com', password: 'password123' })

    const res = await request(app)
      .post('/auth/login')
      .send({ email: 'alice@example.com', password: 'wrongpassword' })

    expect(res.status).toBe(401)
    expect(res.body.error).toMatch(/invalid/i)
  })

  it('rejects protected route with no token (401)', async () => {
    const res = await request(app).get('/auth/me')

    expect(res.status).toBe(401)
    expect(res.body.error).toMatch(/authentication required/i)
  })
})
