/**
 * Stub billing service. Every function here is what a real Stripe integration would
 * replace (e.g. stripe.subscriptions.retrieve, stripe.invoices.list); keep these
 * signatures so callers never need to change when that lands.
 */

export const getCurrentPlan = async (teamId) => ({
  id: 'growth',
  name: 'Growth Plan',
  price: 79,
  currency: 'usd',
  billingCycle: 'monthly',
  renewsAt: new Date(Date.now() + 18 * 24 * 60 * 60 * 1000).toISOString(),
})

export const getUsage = async (teamId) => ({
  aiCredits: { used: 2140, limit: 5000 },
  connectedAccounts: { used: 4, limit: 10 },
  seats: { used: 3, limit: 5 },
  storageGB: { used: 12.4, limit: 50 },
})

export const getInvoices = async (teamId) => [
  {
    id: 'inv_mock_1',
    amount: 79,
    currency: 'usd',
    status: 'paid',
    issuedAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
  },
]
