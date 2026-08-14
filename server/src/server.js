import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import compression from 'compression'
import mongoSanitize from 'express-mongo-sanitize'
import cookieParser from 'cookie-parser'
import routes from './routes/index.js'
import { connectDB } from './config/db.js'
import { connectRedis } from './config/redis.js'
import { validateEnv } from './config/env.js'
import logger from './config/logger.js'
import { httpLogger } from './middleware/httpLogger.js'
import { globalRateLimiter } from './middleware/rateLimiters.js'
import { notFound, errorHandler } from './middleware/errorHandler.js'
import { UPLOAD_DIR } from './services/storageService.js'
import { registerRefreshInstagramTokensJob } from '../jobs/refreshInstagramTokens.js'

validateEnv()

const app = express()
const PORT = process.env.PORT || 5000

// Needed for correct req.ip / secure cookies behind a reverse proxy (ngrok, load balancer) in production.
app.set('trust proxy', 1)

app.use(helmet())
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true }))
app.use(compression())
app.use(httpLogger)
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(cookieParser())
app.use(mongoSanitize())
app.use('/uploads', express.static(UPLOAD_DIR))

app.use('/api/v1', globalRateLimiter, routes)

app.use(notFound)
app.use(errorHandler)

const start = async () => {
  await connectDB()
  await connectRedis()
  registerRefreshInstagramTokensJob()
  app.listen(PORT, () => {
    logger.info(`Server running on port ${PORT}`)
  })
}

start()
