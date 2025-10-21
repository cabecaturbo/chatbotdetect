export interface ChatbotDetectionResult {
  url: string
  hasChatbot: boolean
  services: string[]
  confidence: number
  details: {
    globalObjects: string[]
    domElements: string[]
    scripts: string[]
    networkRequests: string[]
  }
  error?: string
}

export interface BulkDetectionRequest {
  urls: string[]
  options?: {
    timeout?: number
    maxConcurrent?: number
    includeDetails?: boolean
  }
}

export interface DetectionOptions {
  maxConcurrent: number
  timeout: number
  includeDetails: boolean
}

export interface ChatbotPatterns {
  globalObjects: Record<string, string[]>
  domSelectors: string[]
  scriptDomains: string[]
  dataAttributes: string[]
}

