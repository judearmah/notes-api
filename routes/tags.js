import { Router } from 'express'
import { getAllTags } from '../controllers/tagsController.js'

const router = Router()

router.get('/', getAllTags)

export default router
