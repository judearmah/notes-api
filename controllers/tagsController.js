import Tag from '../models/Tag.js'

export async function getAllTags(req, res, next) {
  try {
    const tags = await Tag.find().sort({ name: 1 })
    res.json(tags)
  } catch (err) {
    next(err)
  }
}
