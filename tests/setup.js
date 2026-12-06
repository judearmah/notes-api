import mongoose from 'mongoose'
import { MongoMemoryServer } from 'mongodb-memory-server'
import { beforeAll, beforeEach, afterAll } from 'vitest'

process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-jwt-secret'

let mongoServer

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create({
    instance: { dbName: 'notes-test' },
  })
  await mongoose.connect(mongoServer.getUri(), { dbName: 'notes-test' })
})

beforeEach(async () => {
  const collections = mongoose.connection.collections
  await Promise.all(
    Object.values(collections).map((collection) => collection.deleteMany({}))
  )
})

afterAll(async () => {
  await mongoose.disconnect()
  if (mongoServer) {
    await mongoServer.stop()
  }
})
