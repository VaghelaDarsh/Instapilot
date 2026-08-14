import { Queue, Worker } from 'bullmq'
import { getRedisClient, isRedisAvailable } from '../config/redis.js'
import logger from '../config/logger.js'

const queues = new Map()

/** Lazily creates (or returns) a BullMQ queue by name, backed by the shared Redis connection. Null if Redis is down. */
export const getQueue = (name) => {
  if (!isRedisAvailable()) return null
  if (queues.has(name)) return queues.get(name)

  const queue = new Queue(name, { connection: getRedisClient() })
  queues.set(name, queue)
  return queue
}

/** Registers a worker for the given queue name; no-ops (with a warning) if Redis is unavailable. */
export const registerWorker = (name, processor, options = {}) => {
  if (!isRedisAvailable()) {
    logger.warn(`Skipping worker "${name}" — Redis is unavailable.`)
    return null
  }

  const worker = new Worker(name, processor, { connection: getRedisClient(), ...options })
  worker.on('failed', (job, error) => {
    logger.error(`Job "${name}"#${job?.id} failed: ${error.message}`)
  })
  return worker
}
