import dns from 'node:dns'
import mongoose from 'mongoose'

const FALLBACK_DNS_SERVERS = ['8.8.8.8', '8.8.4.4']

export async function connectDB() {
  const uri = process.env.MONGO_URI
  if (!uri) {
    console.error(
      'Startup failed: MONGO_URI is not set in environment variables. Stopping server.'
    )
    process.exit(1)
  }

  try {
    const conn = await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 })
    console.log(`MongoDB connected: ${conn.connection.host}`)
  } catch (err) {
    if (uri.startsWith('mongodb+srv://') && err.message.includes('querySrv')) {
      try {
        dns.setServers(FALLBACK_DNS_SERVERS)
        const conn = await mongoose.connect(uri, {
          serverSelectionTimeoutMS: 5000,
        })
        console.log(`MongoDB connected: ${conn.connection.host}`)
        return
      } catch (retryErr) {
        console.error(
          `Startup failed: Could not connect to MongoDB (${retryErr.message}). Stopping server.`
        )
        process.exit(1)
      }
    }

    console.error(
      `Startup failed: Could not connect to MongoDB (${err.message}). Stopping server.`
    )
    process.exit(1)
  }
}
