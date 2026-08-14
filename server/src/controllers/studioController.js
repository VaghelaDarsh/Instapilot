import Post from '../models/Post.js'
import InstagramAccount from '../models/InstagramAccount.js'
import { generateCaption, generateImagePrompt } from '../services/aiService.js'

export const generateContent = async (req, res) => {
  try {
    const { contentType, prompt, audience, tone, language, imageStyle, instagramAccountId } = req.body

    if (!contentType || !prompt || !instagramAccountId) {
      return res.status(400).json({ success: false, error: 'contentType, prompt and instagramAccountId are required' })
    }

    const account = await InstagramAccount.findOne({ _id: instagramAccountId, ownerTeamId: req.user.teamId })
    if (!account) {
      return res.status(404).json({ success: false, error: 'Instagram account not found' })
    }

    const [captionResult, imageResult] = await Promise.all([
      generateCaption({ prompt, tone, audience, language }),
      generateImagePrompt({ prompt, style: imageStyle }),
    ])

    const post = await Post.create({
      type: contentType,
      caption: captionResult.caption,
      hashtags: captionResult.hashtags,
      status: 'draft',
      instagramAccountId,
      generatedByAI: true,
    })

    res.status(201).json({
      success: true,
      data: {
        post,
        cta: captionResult.cta,
        imagePrompt: imageResult.imagePrompt,
        isMock: captionResult.isMock || imageResult.isMock,
      },
    })
  } catch (error) {
    res.status(400).json({ success: false, error: error.message })
  }
}
