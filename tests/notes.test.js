import { describe, it, expect } from 'vitest'
import request from 'supertest'
import app from '../app.js'
import { getToken } from './helpers.js'

describe('Notes API', () => {
  it('returns an empty list on GET /notes when database is empty (200)', async () => {
    const res = await request(app).get('/notes')

    expect(res.status).toBe(200)
    expect(res.body).toEqual([])
  })

  it('creates a note on POST /notes (201)', async () => {
    const token = await getToken()

    const res = await request(app)
      .post('/notes')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'First note', body: 'Hello world' })

    expect(res.status).toBe(201)
    expect(res.body).toHaveProperty('_id')
    expect(res.body.title).toBe('First note')
    expect(res.body.body).toBe('Hello world')
  })

  it('lists created notes on GET /notes (200)', async () => {
    const token = await getToken()
    await request(app)
      .post('/notes')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Listed note', body: 'Content' })

    const res = await request(app).get('/notes')

    expect(res.status).toBe(200)
    expect(res.body).toHaveLength(1)
    expect(res.body[0].title).toBe('Listed note')
  })

  it('rejects POST /notes with missing title (400)', async () => {
    const token = await getToken()

    const res = await request(app)
      .post('/notes')
      .set('Authorization', `Bearer ${token}`)
      .send({ body: 'No title provided' })

    expect(res.status).toBe(400)
    expect(res.body.error).toMatch(/title/i)
  })

  it("rejects deleting someone else's note (403)", async () => {
    const aliceToken = await getToken('alice@example.com')
    const bobToken = await getToken('bob@example.com')

    const created = await request(app)
      .post('/notes')
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({ title: "Alice's secret note" })

    const res = await request(app)
      .delete(`/notes/${created.body._id}`)
      .set('Authorization', `Bearer ${bobToken}`)

    expect(res.status).toBe(403)
    expect(res.body.error).toMatch(/forbidden/i)
  })

  it('returns 404 for a bad note id on GET /notes/:id', async () => {
    const res = await request(app).get('/notes/not-a-valid-id')

    expect(res.status).toBe(404)
    expect(res.body.error).toMatch(/not found/i)
  })

  it('updates own note on PATCH /notes/:id (200)', async () => {
    const token = await getToken()
    const created = await request(app)
      .post('/notes')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Original title' })

    const res = await request(app)
      .patch(`/notes/${created.body._id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Updated title' })

    expect(res.status).toBe(200)
    expect(res.body.title).toBe('Updated title')
  })

  it('coerces non-string body to empty string on PATCH /notes/:id (200)', async () => {
    const token = await getToken()
    const created = await request(app)
      .post('/notes')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Note with body', body: 'Initial body' })

    const res = await request(app)
      .patch(`/notes/${created.body._id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ body: null })

    expect(res.status).toBe(200)
    expect(res.body.body).toBe('')
  })

  it('deletes own note on DELETE /notes/:id (204)', async () => {
    const token = await getToken()
    const created = await request(app)
      .post('/notes')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Note to delete' })

    const res = await request(app)
      .delete(`/notes/${created.body._id}`)
      .set('Authorization', `Bearer ${token}`)

    expect(res.status).toBe(204)
  })
})
