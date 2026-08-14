import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import morgan from 'morgan'
import cookieParser from 'cookie-parser'
import routes from './routes/index.js'
import { connectDB } from './config/db.js'
import { notFound, errorHandler } from './middleware/errorHandler.js'
import { UPLOAD_DIR } from './services/storageService.js'
import { registerRefreshInstagramTokensJob } from '../jobs/refreshInstagramTokens.js'

const app = express()
const PORT = process.env.PORT || 5000

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true }))
app.use(morgan('dev'))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(cookieParser())
app.use('/uploads', express.static(UPLOAD_DIR))

app.use('/api/v1', routes)

app.use(notFound)
app.use(errorHandler)

const start = async () => {
  await connectDB()
  registerRefreshInstagramTokensJob()
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`)
  })
}

start()
