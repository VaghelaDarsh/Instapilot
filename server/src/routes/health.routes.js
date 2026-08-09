import { Router } from 'express'

const router = Router()

router.get('/', (req, res) => {
  res.json({ success: true, data: { status: 'ok', uptime: process.uptime() } })
})

export default router
