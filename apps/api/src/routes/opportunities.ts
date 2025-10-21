import { Router, Request, Response } from 'express'
import { OpportunityFinder } from '../services/OpportunityFinder'
import { OpportunityDiscoveryRequest } from '../services/OpportunityFinder'

const router = Router()
const opportunityFinder = new OpportunityFinder()

router.post('/discover', async (req: Request, res: Response) => {
  try {
    const body: OpportunityDiscoveryRequest = req.body
    const { businessType, zipCode, radius = 10, maxResults = 20, includeDetails = false } = body

    if (!businessType || !zipCode) {
      return res.status(400).json({
        error: 'businessType and zipCode are required'
      })
    }

    if (maxResults > 50) {
      return res.status(400).json({
        error: 'Maximum 50 results allowed per request'
      })
    }

    console.log(`🎯 Starting opportunity discovery for ${businessType} in ${zipCode}`)
    
    const results = await opportunityFinder.discoverOpportunities({
      businessType,
      zipCode,
      radius,
      maxResults,
      includeDetails
    })

    console.log(`✅ Discovery complete: ${results.summary.opportunities} opportunities found`)

    res.json(results)

  } catch (error) {
    console.error('Opportunity discovery error:', error)
    res.status(500).json({
      error: error instanceof Error ? error.message : 'Internal server error'
    })
  }
})

router.get('/business-types', async (req: Request, res: Response) => {
  try {
    const businessTypes = await opportunityFinder.getSupportedBusinessTypes()
    
    res.json({
      businessTypes,
      count: businessTypes.length,
      lastUpdated: new Date().toISOString()
    })
  } catch (error) {
    console.error('Error getting business types:', error)
    res.status(500).json({
      error: 'Failed to get business types'
    })
  }
})

router.post('/validate-zipcode', async (req: Request, res: Response) => {
  try {
    const { zipCode } = req.body
    
    if (!zipCode) {
      return res.status(400).json({
        error: 'zipCode is required'
      })
    }

    const isValid = await opportunityFinder.validateZipCode(zipCode)
    
    res.json({
      zipCode,
      isValid,
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    console.error('Error validating zip code:', error)
    res.status(500).json({
      error: 'Failed to validate zip code'
    })
  }
})

export { router as opportunitiesRouter }
