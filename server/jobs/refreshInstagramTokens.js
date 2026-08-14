import cron from 'node-cron'
import InstagramAccount from '../src/models/InstagramAccount.js'
import Notification from '../src/models/Notification.js'
import Team from '../src/models/Team.js'
import { decryptToken, encryptToken, refreshLongLivedToken } from '../src/services/instagramService.js'

const CRON_SCHEDULE = '0 3 * * *' // daily at 03:00
const EXPIRY_WINDOW_DAYS = 5

// Notification.userId is required, so a team-wide alert fans out to every member of the team.
const notifyTeam = async (teamId, message) => {
  const team = await Team.findById(teamId)
  if (!team || !team.members.length) return

  await Notification.insertMany(
    team.members.map((member) => ({ type: 'token_expired', message, userId: member.userId })),
  )
}

/** Refreshes any connected Instagram account's long-lived token expiring within EXPIRY_WINDOW_DAYS. */
export const refreshExpiringInstagramTokens = async () => {
  const expiryThreshold = new Date(Date.now() + EXPIRY_WINDOW_DAYS * 24 * 60 * 60 * 1000)

  const accounts = await InstagramAccount.find({
    accessTokenEncrypted: { $exists: true },
    tokenExpiresAt: { $lte: expiryThreshold },
  }).select('+accessTokenEncrypted')

  for (const account of accounts) {
    try {
      const currentToken = decryptToken(account.accessTokenEncrypted)
      const { accessToken, expiresInSeconds } = await refreshLongLivedToken(currentToken)

      account.accessTokenEncrypted = encryptToken(accessToken)
      account.tokenExpiresAt = new Date(Date.now() + expiresInSeconds * 1000)
      await account.save()
    } catch (error) {
      console.error(`Failed to refresh Instagram token for account ${account._id}: ${error.message}`)
      await notifyTeam(
        account.ownerTeamId,
        `Instagram token for @${account.handle} could not be refreshed and may expire soon. Please reconnect the account.`,
      ).catch((notifyError) => {
        console.error(`Failed to create token_expired notification: ${notifyError.message}`)
      })
    }
  }
}

/** Registers the daily cron job that keeps connected Instagram accounts' long-lived tokens fresh. */
export const registerRefreshInstagramTokensJob = () => {
  cron.schedule(CRON_SCHEDULE, () => {
    refreshExpiringInstagramTokens().catch((error) => {
      console.error(`refreshInstagramTokens job failed: ${error.message}`)
    })
  })
}
