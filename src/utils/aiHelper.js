import axios from 'axios'
import dotenv from 'dotenv'

dotenv.config()

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY
const GEMINI_API_KEY = process.env.GEMINI_API_KEY

// Models that ACTUALLY work on OpenRouter (tested Nov 2025)
const WORKING_MODELS = [
  'deepseek/deepseek-chat',
  'meta-llama/llama-3.1-70b-instruct',
  'google/gemma-2-9b-it',
  'meta-llama/llama-3-8b-instruct'
]

async function tryOpenRouterModels(prompt) {
  if (!OPENROUTER_API_KEY) return null

  for (const model of WORKING_MODELS) {
    try {
      console.log(`🔄 Trying: ${model}`)
      const response = await axios.post(
        'https://openrouter.ai/api/v1/chat/completions',
        {
          model,
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.4,
          max_tokens: 800
        },
        {
          headers: {
            'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
            'HTTP-Referer': 'http://localhost:3000',
            'X-Title': 'MedAI'
          },
          timeout: 20000
        }
      )

      if (response.data?.choices?.[0]?.message?.content) {
        console.log(`✅ ${model} worked!`)
        return response.data.choices[0].message.content
      }
    } catch (error) {
      if (error.response?.status === 404) {
        console.log(`⏭️ ${model} not available, trying next...`)
        continue
      }
      console.error(`❌ ${model} error:`, error.message)
    }
  }
  return null
}

async function tryGemini(prompt) {
  if (!GEMINI_API_KEY) return null

  try {
    console.log('🔄 Trying Gemini...')
    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        contents: [{
          parts: [{ text: prompt }]
        }]
      },
      {
        headers: { 'Content-Type': 'application/json' },
        timeout: 20000
      }
    )

    if (response.data?.candidates?.[0]?.content?.parts?.[0]?.text) {
      console.log('✅ Gemini worked!')
      return response.data.candidates[0].content.parts[0].text
    }
  } catch (error) {
    console.error('❌ Gemini error:', error.message)
  }
  return null
}

export const analyzeSymptoms = async (symptoms, fileAnalysis = null) => {
  try {
    console.log('🤖 Starting AI analysis...')

    const prompt = `You are a medical AI. Analyze symptoms and respond with valid JSON only (no markdown).

Symptoms: ${symptoms}
${fileAnalysis ? `Additional: ${fileAnalysis}` : ''}

JSON format:
{
  "diagnosis": "Primary diagnosis",
  "severity": "low|medium|high",
  "recommendations": ["point 1", "point 2", "point 3"],
  "medicines": ["Medicine 1 - dosage", "Medicine 2 - dosage"],
  "specialist": "Specialist type"
}`

    // Try OpenRouter models
    let result = await tryOpenRouterModels(prompt)

    // Fallback to Gemini
    if (!result) {
      result = await tryGemini(prompt)
    }

    if (!result) {
      throw new Error('All AI providers failed')
    }

    // Parse JSON
    let clean = result.replace(/```json/g, '').replace(/```/g, '').trim()
    let match = clean.match(/\{[\s\S]*\}/)

    if (match) {
      const parsed = JSON.parse(match[0])
      console.log('✅ Analysis complete!')
      return parsed
    }

    return JSON.parse(clean)
  } catch (error) {
    console.error('❌ Analysis failed:', error.message)
    throw new Error('Analysis failed: ' + error.message)
  }
}

export const chatWithSpecialist = async (specialistName, message, history = []) => {
  try {
    console.log(`🤖 ${specialistName} consultation...`)

    const prompt = `You are a ${specialistName}. Answer: ${message}`

    let result = await tryOpenRouterModels(prompt)
    if (!result) result = await tryGemini(prompt)

    if (!result) throw new Error('Chat failed')

    console.log(`✅ Response generated`)
    return result
  } catch (error) {
    console.error('❌ Chat error:', error.message)
    throw error
  }
}

export const analyzeImage = async (imageBase64) => {
  try {
    console.log('🖼️ Analyzing image...')

    if (!GEMINI_API_KEY) {
      return 'Image analysis requires Gemini API key'
    }

    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        contents: [{
          parts: [
            { text: 'Analyze this medical image and describe observations.' },
            {
              inlineData: {
                mimeType: 'image/jpeg',
                data: imageBase64
              }
            }
          ]
        }]
      },
      {
        headers: { 'Content-Type': 'application/json' }
      }
    )

    if (response.data?.candidates?.[0]?.content?.parts?.[0]?.text) {
      console.log('✅ Image analysis complete')
      return response.data.candidates[0].content.parts[0].text
    }

    return 'Image analysis not available'
  } catch (error) {
    console.error('❌ Image error:', error.message)
    return null
  }
}