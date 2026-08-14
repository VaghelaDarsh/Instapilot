import { Router } from 'express'
import { authMiddleware } from '../middleware/authMiddleware.js'
import {
  listAccounts,
  createAccount,
  toggleAutoPosting,
  deleteAccount,
  oauthAuthorize,
  oauthCallback,
} from '../controllers/instagramController.js'

const router = Router()

// Hit via a real browser navigation (no Authorization header available), so it must be
// registered before the shared Bearer-only authMiddleware; it authenticates via cookie instead.
router.get('/oauth/authorize', oauthAuthorize)

router.use(authMiddleware)

router.get('/', listAccounts)
router.post('/', createAccount)
router.post('/oauth/callback', oauthCallback)
router.patch('/:id', toggleAutoPosting)
router.delete('/:id', deleteAccount)

export default router
