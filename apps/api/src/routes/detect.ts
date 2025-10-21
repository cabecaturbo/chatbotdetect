import { Router, Request, Response } from 'express'
import { ChatbotDetector } from '../services/ChatbotDetector'
import { BulkDetectionRequest, ChatbotDetectionResult } from '../types'

const router = Router()
const detector = new ChatbotDetector()

router.post('/', async (req: Request, res: Response) => {
  try {
    const body: BulkDetectionRequest = req.body
    const { urls, options = {} } = body

    if (!urls || !Array.isArray(urls) || urls.length === 0) {
      return res.status(400).json({
        error: 'URLs array is required'
      })
    }

    if (urls.length > 100) {
      return res.status(400).json({
        error: 'Maximum 100 URLs allowed per request'
      })
    }

    console.log(`🔍 Starting bulk detection for ${urls.length} URLs`)
    
    const results = await detector.detectBulk(urls, {
      maxConcurrent: options.maxConcurrent || 5,
      timeout: options.timeout || 10000,
      includeDetails: options.includeDetails || false
    })

    const summary = {
      total: urls.length,
      withChatbots: results.filter(r => r.hasChatbot).length,
      withoutChatbots: results.filter(r => !r.hasChatbot).length,
      errors: results.filter(r => r.error).length,
      services: [...new Set(results.flatMap(r => r.services))],
      averageConfidence: results.reduce((sum, r) => sum + r.confidence, 0) / results.length
    }

    console.log(`✅ Detection complete: ${summary.withChatbots}/${summary.total} with chatbots`)

    res.json({
      summary,
      results,
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error('Bulk detection error:', error)
    res.status(500).json({
      error: 'Internal server error'
    })
  }
})

export { router as detectChatbotsRouter }

