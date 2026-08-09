import jwt from 'jsonwebtoken'

const ACCESS_TOKEN_EXPIRY = '15m'
const REFRESH_TOKEN_EXPIRY = '7d'

/** Signs a short-lived access token for the given payload (e.g. { id: user._id, role }). */
export const signAccessToken = (payload) =>
  jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: ACCESS_TOKEN_EXPIRY })

/** Signs a long-lived refresh token for the given payload. */
export const signRefreshToken = (payload) =>
  jwt.sign(payload, process.env.JWT_REFRESH_SECRET, { expiresIn: REFRESH_TOKEN_EXPIRY })

/** Verifies a refresh token, throwing if it is missing, expired or invalid. */
export const verifyRefreshToken = (token) => jwt.verify(token, process.env.JWT_REFRESH_SECRET)

/** Verifies an access token, throwing if it is missing, expired or invalid. */
export const verifyAccessToken = (token) => jwt.verify(token, process.env.JWT_SECRET)
