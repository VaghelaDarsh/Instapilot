import OpenAI from 'openai'

const apiKey = process.env.OPENAI_API_KEY
const client = apiKey ? new OpenAI({ apiKey }) : null

const MOCK_HASHTAGS = ['#contentcreator', '#socialmediamarketing', '#growthhacking']

const buildMockCaption = ({ prompt, tone, audience }) => ({
  caption: `${prompt || 'Exciting new update from our team'} — written for ${audience || 'your audience'} in a ${tone || 'friendly'} tone. (mock response — set OPENAI_API_KEY for real AI captions)`,
  hashtags: MOCK_HASHTAGS,
  cta: 'Tap the link in bio to learn more!',
  isMock: true,
})

const buildMockImagePrompt = ({ prompt, style }) => ({
  imagePrompt: `A ${style || 'vibrant, high-detail'} illustration of: ${prompt || 'a modern social media post'} (mock response — set OPENAI_API_KEY for real AI prompts)`,
  isMock: true,
})

/** Generates a caption + hashtags + CTA via OpenAI; falls back to a mock if OPENAI_API_KEY is unset or the call fails. */
export const generateCaption = async ({ prompt, tone, audience, language }) => {
  if (!client) return buildMockCaption({ prompt, tone, audience })

  try {
    const completion = await client.chat.completions.create({
      model: 'gpt-4o-mini',
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content:
            'You are a social media copywriter. Reply with strict JSON only: { "caption": string, "hashtags": string[], "cta": string }.',
        },
        {
          role: 'user',
          content: `Write an Instagram caption.\nPrompt: ${prompt}\nTone: ${tone || 'friendly'}\nAudience: ${audience || 'general'}\nLanguage: ${language || 'English'}`,
        },
      ],
    })

    const parsed = JSON.parse(completion.choices[0].message.content)
    return {
      caption: parsed.caption,
      hashtags: parsed.hashtags || [],
      cta: parsed.cta || '',
      isMock: false,
    }
  } catch (error) {
    console.error(`generateCaption fell back to mock: ${error.message}`)
    return buildMockCaption({ prompt, tone, audience })
  }
}

/** Expands a brief into a detailed AI image-generation prompt via OpenAI; same mock fallback as generateCaption. */
export const generateImagePrompt = async ({ prompt, style }) => {
  if (!client) return buildMockImagePrompt({ prompt, style })

  try {
    const completion = await client.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content:
            'You expand short briefs into detailed, vivid prompts for an AI image generator. Reply with the prompt text only.',
        },
        {
          role: 'user',
          content: `Brief: ${prompt}\nVisual style: ${style || 'modern, premium'}`,
        },
      ],
    })

    return {
      imagePrompt: completion.choices[0].message.content.trim(),
      isMock: false,
    }
  } catch (error) {
    console.error(`generateImagePrompt fell back to mock: ${error.message}`)
    return buildMockImagePrompt({ prompt, style })
  }
}
