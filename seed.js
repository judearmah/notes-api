import 'dotenv/config'
import mongoose from 'mongoose'
import { connectDB } from './config/db.js'
import Tag from './models/Tag.js'

const DEFAULT_TAGS = [
  { name: 'Work' },
  { name: 'Personal' },
  { name: 'Urgent' },
]

async function seed() {
  await connectDB()

  for (const tag of DEFAULT_TAGS) {
    await Tag.findOneAndUpdate(
      { name: tag.name },
      { $setOnInsert: tag },
      { upsert: true, new: true }
    )
  }

  const allTags = await Tag.find().sort({ name: 1 })
  console.log(
    'Seeded tags:',
    allTags.map((t) => `${t.name} (${t._id})`).join(', ')
  )
  await mongoose.disconnect()
}

seed().catch((err) => {
  console.error('Seed failed:', err)
  process.exit(1)
})
