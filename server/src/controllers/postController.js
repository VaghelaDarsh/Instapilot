import Post from '../models/Post.js'
import InstagramAccount from '../models/InstagramAccount.js'
import { publishPostToInstagram } from '../services/instagramService.js'
import { ok, created, fail } from '../utils/apiResponse.js'
import { parseListQuery, buildMeta } from '../utils/queryBuilder.js'

const getTeamAccountIds = async (teamId) => {
  const accounts = await InstagramAccount.find({ ownerTeamId: teamId }).select('_id')
  return accounts.map((account) => account._id)
}

// Loads a post and confirms its Instagram account belongs to the requesting user's team.
const findScopedPost = async (postId, teamId) => {
  const post = await Post.findById(postId)
  if (!post) return null

  const account = await InstagramAccount.findOne({ _id: post.instagramAccountId, ownerTeamId: teamId })
  if (!account) return null

  return post
}

export const listPosts = async (req, res) => {
  try {
    const accountIds = await getTeamAccountIds(req.user.teamId)
    const { page, limit, skip, sort, filter } = parseListQuery(req.query, {
      allowedSort: ['scheduledAt', 'createdAt', 'publishedAt'],
      allowedFilters: { status: 'string', type: 'string' },
      searchFields: ['caption'],
      dateField: 'scheduledAt',
      defaultSort: 'scheduledAt',
    })

    const scopedFilter = { ...filter, instagramAccountId: { $in: accountIds } }

    const [posts, total] = await Promise.all([
      Post.find(scopedFilter).sort(sort).skip(skip).limit(limit),
      Post.countDocuments(scopedFilter),
    ])

    ok(res, posts, buildMeta(page, limit, total))
  } catch (error) {
    fail(res, 500, error.message)
  }
}

export const createPost = async (req, res) => {
  try {
    const { type, caption, hashtags, mediaUrl, status, scheduledAt, instagramAccountId, generatedByAI } = req.body
    if (!type || !instagramAccountId) {
      return res.status(400).json({ success: false, error: 'type and instagramAccountId are required' })
    }

    const account = await InstagramAccount.findOne({ _id: instagramAccountId, ownerTeamId: req.user.teamId })
    if (!account) {
      return res.status(404).json({ success: false, error: 'Instagram account not found' })
    }

    const post = await Post.create({
      type,
      caption,
      hashtags,
      mediaUrl,
      status,
      scheduledAt,
      instagramAccountId,
      generatedByAI,
    })

    res.status(201).json({ success: true, data: post })
  } catch (error) {
    res.status(400).json({ success: false, error: error.message })
  }
}

export const updatePost = async (req, res) => {
  try {
    const post = await findScopedPost(req.params.id, req.user.teamId)
    if (!post) {
      return res.status(404).json({ success: false, error: 'Post not found' })
    }

    const allowedFields = ['type', 'caption', 'hashtags', 'mediaUrl', 'status', 'scheduledAt', 'generatedByAI']
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        post[field] = req.body[field]
      }
    })

    await post.save()
    res.json({ success: true, data: post })
  } catch (error) {
    res.status(400).json({ success: false, error: error.message })
  }
}

export const deletePost = async (req, res) => {
  try {
    const post = await findScopedPost(req.params.id, req.user.teamId)
    if (!post) {
      return res.status(404).json({ success: false, error: 'Post not found' })
    }

    await post.deleteOne()
    res.json({ success: true, data: null })
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
}

export const publishPost = async (req, res) => {
  try {
    const post = await findScopedPost(req.params.id, req.user.teamId)
    if (!post) {
      return res.status(404).json({ success: false, error: 'Post not found' })
    }

    // accessTokenEncrypted is select:false on the schema, so it must be requested explicitly.
    const account = await InstagramAccount.findById(post.instagramAccountId).select('+accessTokenEncrypted')
    if (!account) {
      return res.status(404).json({ success: false, error: 'Instagram account not found' })
    }

    let mediaId
    try {
      ;({ mediaId } = await publishPostToInstagram({ account, post }))
    } catch (publishError) {
      post.status = 'failed'
      await post.save()
      return res.status(502).json({ success: false, error: publishError.message })
    }

    post.status = 'published'
    post.publishedAt = new Date()
    post.externalMediaId = mediaId
    await post.save()

    res.json({ success: true, data: post })
  } catch (error) {
    res.status(400).json({ success: false, error: error.message })
  }
}
