import request from 'supertest'
import app from '../app.js'

export async function getToken(
  email = 'alice@example.com',
  password = 'password123'
) {
  await request(app).post('/auth/register').send({ email, password })
  const res = await request(app).post('/auth/login').send({ email, password })
  return res.body.token
}
