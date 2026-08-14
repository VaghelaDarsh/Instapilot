import { getCurrentPlan, getUsage, getInvoices } from '../services/billingService.js'

export const getBillingOverview = async (req, res) => {
  try {
    const [plan, usage, invoices] = await Promise.all([
      getCurrentPlan(req.user.teamId),
      getUsage(req.user.teamId),
      getInvoices(req.user.teamId),
    ])

    res.json({ success: true, data: { plan, usage, invoices, isMock: true } })
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
}
