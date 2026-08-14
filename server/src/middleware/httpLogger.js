import crypto from 'crypto'
import pinoHttp from 'pino-http'
import logger from '../config/logger.js'

/** Structured request logging with a correlation id echoed back as X-Request-Id. */
export const httpLogger = pinoHttp({
  logger,
  genReqId: (req, res) => {
    const id = req.headers['x-request-id'] || crypto.randomUUID()
    res.setHeader('X-Request-Id', id)
    return id
  },
  customLogLevel: (req, res, err) => {
    if (err || res.statusCode >= 500) return 'error'
    if (res.statusCode >= 400) return 'warn'
    return 'info'
  },
})
