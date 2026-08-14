const REQUIRED_VARS = ['MONGO_URI', 'JWT_SECRET', 'JWT_REFRESH_SECRET', 'TOKEN_ENCRYPTION_KEY']

/** Fails fast at boot instead of failing on the first request that needs a missing/malformed secret. */
export const validateEnv = () => {
  const missing = REQUIRED_VARS.filter((key) => !process.env[key])
  if (missing.length) {
    throw new Error(`Missing required environment variable(s): ${missing.join(', ')}`)
  }

  if (!/^[0-9a-f]{64}$/i.test(process.env.TOKEN_ENCRYPTION_KEY)) {
    throw new Error('TOKEN_ENCRYPTION_KEY must be a 64-character hex string (32 bytes)')
  }

  if (process.env.JWT_SECRET === process.env.JWT_REFRESH_SECRET) {
    throw new Error('JWT_SECRET and JWT_REFRESH_SECRET must be different')
  }

  if (!process.env.REDIS_URL) {
    console.warn('REDIS_URL not set — queue-backed features (scheduling, automations) will be disabled.')
  }
}
