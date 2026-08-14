import crypto from 'crypto'

const ENCRYPTION_ALGORITHM = 'aes-256-gcm'
const IV_LENGTH_BYTES = 12

const GRAPH_API_VERSION = process.env.INSTAGRAM_GRAPH_API_VERSION || 'v21.0'
// Instagram API with Instagram Login issues its own token type, distinct from Facebook's —
// every call (including publishing) goes through graph.instagram.com, not graph.facebook.com.
const GRAPH_BASE_URL = `https://graph.instagram.com/${GRAPH_API_VERSION}`

const CONTAINER_POLL_INTERVAL_MS = 2000
const CONTAINER_POLL_MAX_ATTEMPTS = 30

const MEDIA_TYPE_BY_POST_TYPE = {
  reel: 'REELS',
  story: 'STORIES',
}

// AES-256-GCM key must come from env as a 64-char hex string (32 bytes); never hardcode or log it.
const getEncryptionKey = () => {
  const key = process.env.TOKEN_ENCRYPTION_KEY
  if (!key) {
    throw new Error('Missing TOKEN_ENCRYPTION_KEY env var')
  }
  const keyBuffer = Buffer.from(key, 'hex')
  if (keyBuffer.length !== 32) {
    throw new Error('TOKEN_ENCRYPTION_KEY must be a 64-character hex string (32 bytes)')
  }
  return keyBuffer
}

/** Encrypts a plaintext token with AES-256-GCM; returns `iv:authTag:ciphertext` as hex. */
export const encryptToken = (plainText) => {
  const iv = crypto.randomBytes(IV_LENGTH_BYTES)
  const cipher = crypto.createCipheriv(ENCRYPTION_ALGORITHM, getEncryptionKey(), iv)
  const ciphertext = Buffer.concat([cipher.update(plainText, 'utf8'), cipher.final()])
  const authTag = cipher.getAuthTag()
  return [iv, authTag, ciphertext].map((buf) => buf.toString('hex')).join(':')
}

/** Decrypts a token previously produced by encryptToken. */
export const decryptToken = (payload) => {
  const [ivHex, authTagHex, ciphertextHex] = (payload || '').split(':')
  if (!ivHex || !authTagHex || !ciphertextHex) {
    throw new Error('Malformed encrypted token payload')
  }

  const decipher = crypto.createDecipheriv(ENCRYPTION_ALGORITHM, getEncryptionKey(), Buffer.from(ivHex, 'hex'))
  decipher.setAuthTag(Buffer.from(authTagHex, 'hex'))
  const plaintext = Buffer.concat([decipher.update(Buffer.from(ciphertextHex, 'hex')), decipher.final()])
  return plaintext.toString('utf8')
}

/** Step 1 of Instagram Login: exchanges the authorization code for a short-lived access token. */
export const exchangeCodeForShortLivedToken = async ({ code, redirectUri }) => {
  const body = new URLSearchParams({
    client_id: process.env.INSTAGRAM_APP_ID,
    client_secret: process.env.INSTAGRAM_APP_SECRET,
    grant_type: 'authorization_code',
    redirect_uri: redirectUri || process.env.INSTAGRAM_REDIRECT_URI,
    code,
  })

  const response = await fetch('https://api.instagram.com/oauth/access_token', { method: 'POST', body })
  const data = await response.json()
  if (!response.ok) {
    throw new Error(data.error_message || 'Failed to exchange authorization code')
  }

  return { accessToken: data.access_token, igUserId: String(data.user_id) }
}

/** Step 2 of Instagram Login: exchanges a short-lived token for a 60-day long-lived token. */
export const exchangeForLongLivedToken = async (shortLivedToken) => {
  const url = new URL('https://graph.instagram.com/access_token')
  url.searchParams.set('grant_type', 'ig_exchange_token')
  url.searchParams.set('client_secret', process.env.INSTAGRAM_APP_SECRET)
  url.searchParams.set('access_token', shortLivedToken)

  const response = await fetch(url)
  const data = await response.json()
  if (!response.ok) {
    throw new Error(data.error?.message || 'Failed to exchange for a long-lived token')
  }

  return { accessToken: data.access_token, expiresInSeconds: data.expires_in }
}

/** Refreshes a long-lived token before it expires (valid tokens can be refreshed after 24h). */
export const refreshLongLivedToken = async (longLivedToken) => {
  const url = new URL('https://graph.instagram.com/refresh_access_token')
  url.searchParams.set('grant_type', 'ig_refresh_token')
  url.searchParams.set('access_token', longLivedToken)

  const response = await fetch(url)
  const data = await response.json()
  if (!response.ok) {
    throw new Error(data.error?.message || 'Failed to refresh long-lived token')
  }

  return { accessToken: data.access_token, expiresInSeconds: data.expires_in }
}

/** Fetches the connected account's Instagram-scoped user id, username and account type. */
export const fetchIgProfile = async (accessToken) => {
  const url = new URL(`${GRAPH_BASE_URL}/me`)
  url.searchParams.set('fields', 'user_id,username,account_type')
  url.searchParams.set('access_token', accessToken)

  const response = await fetch(url)
  const data = await response.json()
  if (!response.ok) {
    throw new Error(data.error?.message || 'Failed to fetch Instagram profile')
  }

  return { igUserId: String(data.user_id), username: data.username, accountType: data.account_type }
}

// Instagram's Graph API fetches media by URL server-side, so relative /uploads paths must be made absolute.
const resolveMediaUrl = (mediaUrl) => {
  if (/^https?:\/\//i.test(mediaUrl)) return mediaUrl
  if (!process.env.PUBLIC_BASE_URL) {
    throw new Error('PUBLIC_BASE_URL must be set to publish locally stored media to Instagram')
  }
  return `${process.env.PUBLIC_BASE_URL.replace(/\/$/, '')}${mediaUrl}`
}

const buildCaption = (post) => {
  const hashtags = (post.hashtags || []).join(' ')
  return [post.caption, hashtags].filter(Boolean).join('\n\n')
}

const createMediaContainer = async ({ igUserId, accessToken, mediaUrl, caption, postType }) => {
  const url = new URL(`${GRAPH_BASE_URL}/${igUserId}/media`)
  url.searchParams.set('access_token', accessToken)
  if (caption) url.searchParams.set('caption', caption)

  const mediaType = MEDIA_TYPE_BY_POST_TYPE[postType]
  if (mediaType) url.searchParams.set('media_type', mediaType)

  const isVideo = postType === 'reel' || /\.(mp4|mov)$/i.test(mediaUrl)
  url.searchParams.set(isVideo ? 'video_url' : 'image_url', mediaUrl)

  const response = await fetch(url, { method: 'POST' })
  const data = await response.json()
  if (!response.ok) {
    throw new Error(data.error?.message || 'Failed to create media container')
  }

  return data.id
}

const waitForContainerReady = async ({ containerId, accessToken }) => {
  for (let attempt = 0; attempt < CONTAINER_POLL_MAX_ATTEMPTS; attempt += 1) {
    const url = new URL(`${GRAPH_BASE_URL}/${containerId}`)
    url.searchParams.set('fields', 'status_code,status')
    url.searchParams.set('access_token', accessToken)

    const response = await fetch(url)
    const data = await response.json()
    if (!response.ok) {
      throw new Error(data.error?.message || 'Failed to check media container status')
    }

    if (data.status_code === 'FINISHED') return
    if (data.status_code === 'ERROR') {
      throw new Error(data.status || 'Instagram failed to process the media container')
    }

    await new Promise((resolve) => setTimeout(resolve, CONTAINER_POLL_INTERVAL_MS))
  }

  throw new Error('Timed out waiting for Instagram to process the media container')
}

const publishContainer = async ({ igUserId, accessToken, containerId }) => {
  const url = new URL(`${GRAPH_BASE_URL}/${igUserId}/media_publish`)
  url.searchParams.set('creation_id', containerId)
  url.searchParams.set('access_token', accessToken)

  const response = await fetch(url, { method: 'POST' })
  const data = await response.json()
  if (!response.ok) {
    throw new Error(data.error?.message || 'Failed to publish media')
  }

  return data.id
}

/**
 * Full publish pipeline for a post: create the media container, poll until Instagram
 * finishes processing it, then publish. Returns the published media id.
 */
export const publishPostToInstagram = async ({ account, post }) => {
  if (!account.accessTokenEncrypted || !account.igUserId) {
    throw new Error('Instagram account is not connected via OAuth')
  }
  if (!post.mediaUrl) {
    throw new Error('Post has no mediaUrl to publish')
  }

  const accessToken = decryptToken(account.accessTokenEncrypted)
  const mediaUrl = resolveMediaUrl(post.mediaUrl)

  const containerId = await createMediaContainer({
    igUserId: account.igUserId,
    accessToken,
    mediaUrl,
    caption: buildCaption(post),
    postType: post.type,
  })

  await waitForContainerReady({ containerId, accessToken })

  const mediaId = await publishContainer({ igUserId: account.igUserId, accessToken, containerId })

  return { mediaId, containerId }
}
