import Redis from 'ioredis'
import logger from './logger.js'

let client = null
let unavailable = false

/**
 * Returns the shared Redis connection, creating it on first call. Returns null (instead of
 * throwing) when REDIS_URL is unset or the connection has failed, so queue-backed features
 * degrade gracefully in environments without Redis rather than crashing the whole API.
 */
export const getRedisClient = () => {
  if (unavailable) return null
  if (client) return client

  const url = process.env.REDIS_URL
  if (!url) {
    unavailable = true
    return null
  }

  // maxRetriesPerRequest must be null for BullMQ's blocking connections.
  client = new Redis(url, { maxRetriesPerRequest: null, lazyConnect: true })
  client.on('error', (error) => logger.error(`Redis error: ${error.message}`))

  return client
}

/** Attempts to connect to Redis at boot; logs and disables queue features on failure instead of exiting. */
export const connectRedis = async () => {
  const redisClient = getRedisClient()
  if (!redisClient) {
    logger.warn('Redis unavailable — scheduling, automation and refresh queues are disabled.')
    return false
  }

  try {
    await redisClient.connect()
    logger.info('Redis connected')
    return true
  } catch (error) {
    logger.error(`Redis connection failed: ${error.message}`)
    unavailable = true
    client = null
    return false
  }
}

export const isRedisAvailable = () => Boolean(client) && !unavailable
