import crypto from 'crypto'
import InstagramAccount from '../models/InstagramAccount.js'
import User from '../models/User.js'
import {
  exchangeCodeForShortLivedToken,
  exchangeForLongLivedToken,
  fetchIgProfile,
  encryptToken,
} from '../services/instagramService.js'
import { signOAuthState, verifyRefreshToken } from '../utils/token.js'

const INSTAGRAM_OAUTH_SCOPES = ['instagram_business_basic', 'instagram_business_content_publish']
const REFRESH_COOKIE_NAME = 'refreshToken'

export const listAccounts = async (req, res) => {
  try {
    const accounts = await InstagramAccount.find({ ownerTeamId: req.user.teamId })
    res.json({ success: true, data: accounts })
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
}

export const createAccount = async (req, res) => {
  try {
    const { handle, displayName, accountType, followers, following, postsCount, connected, autoPosting } = req.body
    if (!handle || !displayName || !accountType) {
      return res.status(400).json({ success: false, error: 'handle, displayName and accountType are required' })
    }

    const account = await InstagramAccount.create({
      handle,
      displayName,
      accountType,
      followers,
      following,
      postsCount,
      connected,
      autoPosting,
      ownerTeamId: req.user.teamId,
    })

    res.status(201).json({ success: true, data: account })
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ success: false, error: 'This handle is already connected for your team' })
    }
    res.status(500).json({ success: false, error: error.message })
  }
}

export const toggleAutoPosting = async (req, res) => {
  try {
    const account = await InstagramAccount.findOne({ _id: req.params.id, ownerTeamId: req.user.teamId })
    if (!account) {
      return res.status(404).json({ success: false, error: 'Instagram account not found' })
    }

    account.autoPosting = !account.autoPosting
    await account.save()

    res.json({ success: true, data: account })
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
}

export const deleteAccount = async (req, res) => {
  try {
    const account = await InstagramAccount.findOneAndDelete({ _id: req.params.id, ownerTeamId: req.user.teamId })
    if (!account) {
      return res.status(404).json({ success: false, error: 'Instagram account not found' })
    }

    res.json({ success: true, data: null })
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
}

/**
 * Starts the Instagram Business Login flow: builds Meta's authorization URL and redirects
 * the browser to it. This is what the frontend "Connect Instagram" button should hit.
 * A full-page navigation can't carry an Authorization header, so this route (registered
 * ahead of the shared authMiddleware) authenticates via the httpOnly refresh cookie instead.
 */
export const oauthAuthorize = async (req, res) => {
  const loginUrl = `${process.env.CLIENT_URL || 'http://localhost:5173'}/login`

  try {
    const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME]
    if (!refreshToken) return res.redirect(loginUrl)

    const decoded = verifyRefreshToken(refreshToken)
    const user = await User.findById(decoded.id).select('teamId')
    if (!user) return res.redirect(loginUrl)

    // Bind this attempt to the requesting team + a random nonce, signed so the callback can
    // later verify the state wasn't forged or replayed (CSRF protection).
    const state = signOAuthState({ teamId: user.teamId, nonce: crypto.randomBytes(16).toString('hex') })

    const url = new URL('https://www.instagram.com/oauth/authorize')
    url.searchParams.set('client_id', process.env.INSTAGRAM_APP_ID)
    url.searchParams.set('redirect_uri', process.env.INSTAGRAM_REDIRECT_URI)
    url.searchParams.set('response_type', 'code')
    url.searchParams.set('scope', INSTAGRAM_OAUTH_SCOPES.join(','))
    url.searchParams.set('state', state)

    res.redirect(url.toString())
  } catch (error) {
    res.redirect(loginUrl)
  }
}

/**
 * Completes the Instagram Login flow: exchanges the code for a short-lived token, upgrades it
 * to a long-lived token, fetches the connected profile, and upserts that single account with
 * the token encrypted at rest. No Facebook Page or Facebook Login is involved.
 */
export const oauthCallback = async (req, res) => {
  try {
    const { code, redirectUri } = req.body
    if (!code) {
      return res.status(400).json({ success: false, error: 'code is required' })
    }

    const { accessToken: shortLivedToken } = await exchangeCodeForShortLivedToken({ code, redirectUri })
    const { accessToken: longLivedToken, expiresInSeconds } = await exchangeForLongLivedToken(shortLivedToken)
    const profile = await fetchIgProfile(longLivedToken)

    const account = await InstagramAccount.findOneAndUpdate(
      { ownerTeamId: req.user.teamId, igUserId: profile.igUserId },
      {
        $set: {
          handle: profile.username,
          displayName: profile.username,
          accountType: profile.accountType === 'BUSINESS' ? 'business' : 'creator',
          igUserId: profile.igUserId,
          accessTokenEncrypted: encryptToken(longLivedToken),
          tokenExpiresAt: new Date(Date.now() + expiresInSeconds * 1000),
          connected: true,
          ownerTeamId: req.user.teamId,
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    )

    res.status(201).json({ success: true, data: account })
  } catch (error) {
    res.status(400).json({ success: false, error: error.message })
  }
}
