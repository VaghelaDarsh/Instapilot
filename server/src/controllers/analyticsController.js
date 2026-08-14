import InstagramAccount from '../models/InstagramAccount.js'
import Post from '../models/Post.js'
import AnalyticsSnapshot from '../models/AnalyticsSnapshot.js'

const getTeamAccountIds = async (teamId) => {
  const accounts = await InstagramAccount.find({ ownerTeamId: teamId }).select('_id')
  return accounts.map((account) => account._id)
}

// Deterministic-looking 30-day placeholder series, used only until real snapshots exist.
const buildMockSeries = (days = 30) => {
  const baseFollowers = 4200
  const baseReach = 8000

  return Array.from({ length: days }, (_, index) => {
    const dayIndex = index + 1
    const date = new Date()
    date.setDate(date.getDate() - (days - dayIndex))

    const likes = Math.round(220 + dayIndex * 2.5)
    const comments = Math.round(18 + dayIndex * 0.4)
    const shares = Math.round(9 + dayIndex * 0.2)

    return {
      date: date.toISOString().slice(0, 10),
      followers: Math.round(baseFollowers + dayIndex * 12),
      reach: Math.round(baseReach + Math.sin(dayIndex / 3) * 900 + dayIndex * 40),
      engagement: likes + comments + shares,
      likes,
      comments,
      shares,
    }
  })
}

export const getOverview = async (req, res) => {
  try {
    const accountIds = await getTeamAccountIds(req.user.teamId)

    const [accountsSummary] = await InstagramAccount.aggregate([
      { $match: { ownerTeamId: req.user.teamId } },
      {
        $group: {
          _id: null,
          totalAccounts: { $sum: 1 },
          totalFollowers: { $sum: '$followers' },
          totalFollowing: { $sum: '$following' },
          totalPostsCount: { $sum: '$postsCount' },
        },
      },
    ])

    const postsByStatus = await Post.aggregate([
      { $match: { instagramAccountId: { $in: accountIds } } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ])

    const posts = postsByStatus.reduce(
      (summary, { _id, count }) => ({ ...summary, [_id]: count }),
      { draft: 0, scheduled: 0, published: 0, failed: 0 },
    )
    posts.total = postsByStatus.reduce((sum, { count }) => sum + count, 0)

    const snapshotCount = await AnalyticsSnapshot.countDocuments({ instagramAccountId: { $in: accountIds } })

    let timeSeries
    let isMock

    if (snapshotCount === 0) {
      timeSeries = buildMockSeries()
      isMock = true
    } else {
      const grouped = await AnalyticsSnapshot.aggregate([
        { $match: { instagramAccountId: { $in: accountIds } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$capturedAt' } },
            followers: { $avg: '$followers' },
            reach: { $sum: '$reach' },
            likes: { $sum: '$likes' },
            comments: { $sum: '$comments' },
            shares: { $sum: '$shares' },
          },
        },
        { $sort: { _id: 1 } },
      ])

      timeSeries = grouped.map((day) => ({
        date: day._id,
        followers: Math.round(day.followers),
        reach: day.reach,
        engagement: day.likes + day.comments + day.shares,
        likes: day.likes,
        comments: day.comments,
        shares: day.shares,
      }))
      isMock = false
    }

    res.json({
      success: true,
      data: {
        accounts: accountsSummary || { totalAccounts: 0, totalFollowers: 0, totalFollowing: 0, totalPostsCount: 0 },
        posts,
        timeSeries,
        isMock,
      },
    })
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
}
