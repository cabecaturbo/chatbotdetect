import { BusinessDiscovery, Business, OpportunityResult } from './BusinessDiscovery'
import { ChatbotDetector } from './ChatbotDetector'

export interface OpportunityDiscoveryRequest {
  businessType: string
  zipCode: string
  radius?: number
  maxResults?: number
  includeDetails?: boolean
}

export interface OpportunityDiscoveryResponse {
  summary: {
    totalBusinesses: number
    withWebsites: number
    opportunities: number // businesses without chatbots
    errors: number
    businessType: string
    zipCode: string
    radius: number
  }
  results: OpportunityResult[]
  timestamp: string
}

export class OpportunityFinder {
  private businessDiscovery: BusinessDiscovery
  private chatbotDetector: ChatbotDetector

  constructor() {
    this.businessDiscovery = new BusinessDiscovery()
    this.chatbotDetector = new ChatbotDetector()
  }

  async discoverOpportunities(request: OpportunityDiscoveryRequest): Promise<OpportunityDiscoveryResponse> {
    console.log(`🔍 Discovering opportunities for ${request.businessType} in ${request.zipCode}`)
    
    try {
      // Step 1: Find local businesses
      const businesses = await this.businessDiscovery.findBusinesses({
        businessType: request.businessType,
        zipCode: request.zipCode,
        radius: request.radius || 10,
        maxResults: request.maxResults || 20
      })

      console.log(`📍 Found ${businesses.length} businesses`)

      // Step 2: Filter businesses with websites
      const businessesWithWebsites = businesses.filter(business => 
        business.website && this.isValidUrl(business.website)
      )

      console.log(`🌐 ${businessesWithWebsites.length} businesses have websites`)

      // Step 3: Detect chatbots on their websites
      const websiteUrls = businessesWithWebsites.map(business => business.website!)
      const chatbotResults = await this.chatbotDetector.detectBulk(websiteUrls, {
        maxConcurrent: 5,
        timeout: 10000,
        includeDetails: request.includeDetails || false
      })

      // Step 4: Combine business data with chatbot detection results
      const results: OpportunityResult[] = businessesWithWebsites.map((business, index) => {
        const chatbotResult = chatbotResults[index]
        
        return {
          business,
          hasChatbot: chatbotResult.hasChatbot,
          confidence: chatbotResult.confidence,
          services: chatbotResult.services,
          website: business.website!,
          opportunity: !chatbotResult.hasChatbot, // Opportunity if NO chatbot
          error: chatbotResult.error
        }
      })

      // Step 5: Filter for opportunities (businesses without chatbots)
      const opportunities = results.filter(result => result.opportunity && !result.error)

      console.log(`🎯 Found ${opportunities.length} opportunities`)

      const summary = {
        totalBusinesses: businesses.length,
        withWebsites: businessesWithWebsites.length,
        opportunities: opportunities.length,
        errors: results.filter(r => r.error).length,
        businessType: request.businessType,
        zipCode: request.zipCode,
        radius: request.radius || 10
      }

      return {
        summary,
        results,
        timestamp: new Date().toISOString()
      }

    } catch (error) {
      console.error('Opportunity discovery error:', error)
      throw new Error('Failed to discover opportunities')
    }
  }

  private isValidUrl(url: string): boolean {
    try {
      const urlObj = new URL(url)
      return urlObj.protocol === 'http:' || urlObj.protocol === 'https:'
    } catch {
      return false
    }
  }

  async getSupportedBusinessTypes(): Promise<string[]> {
    return this.businessDiscovery.getSupportedBusinessTypes()
  }

  async validateZipCode(zipCode: string): Promise<boolean> {
    return this.businessDiscovery.validateZipCode(zipCode)
  }
}
