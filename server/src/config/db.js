import mongoose from 'mongoose'

const MAX_RETRIES = 5
const BASE_DELAY_MS = 1000

/** Connects to MongoDB using MONGO_URI, retrying with exponential backoff before exiting. */
export const connectDB = async (retries = MAX_RETRIES, delayMs = BASE_DELAY_MS) => {
  try {
    await mongoose.connect(process.env.MONGO_URI)
    console.log('MongoDB connected')
  } catch (error) {
    if (retries === 0) {
      console.error(`MongoDB connection failed permanently: ${error.message}`)
      process.exit(1)
    }
    console.warn(`MongoDB connection failed (${error.message}). Retrying in ${delayMs}ms, ${retries} attempt(s) left`)
    await new Promise((resolve) => setTimeout(resolve, delayMs))
    return connectDB(retries - 1, delayMs * 2)
  }
}
