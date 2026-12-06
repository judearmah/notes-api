import 'dotenv/config'
import app from './app.js'
import { connectDB } from './config/db.js'

if (!process.env.JWT_SECRET) {
  console.error(
    'Startup failed: JWT_SECRET is not set in environment variables. Stopping server.'
  )
  process.exit(1)
}

const PORT = process.env.PORT || 4000

await connectDB()

app.listen(PORT, () => {
  console.log(`notes-api running on http://localhost:${PORT}`)
})
