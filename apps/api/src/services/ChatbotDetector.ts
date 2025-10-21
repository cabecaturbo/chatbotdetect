import { JSDOM } from 'jsdom'
import axios from 'axios'
import pLimit from 'p-limit'
import { ChatbotDetectionResult, DetectionOptions, ChatbotPatterns } from '../types'

export class ChatbotDetector {
  private patterns: ChatbotPatterns = {
    globalObjects: {
      'Intercom': ['Intercom', 'intercomSettings'],
      'Zendesk': ['zE', 'zESettings'],
      'Drift': ['drift', 'driftSettings'],
      'Crisp': ['$crisp', 'CRISP_WEBSITE_ID'],
      'Tawk.to': ['Tawk_API', 'Tawk'],
      'LiveChat': ['LC_API', 'LC_Invite'],
      'HubSpot': ['hbspt', 'HubSpotConversations'],
      'Freshchat': ['fcWidget', 'FCWidget'],
      'Tidio': ['tidioChatApi', 'TidioChatApi'],
      'Olark': ['olark', 'olarkSettings'],
      'Userlike': ['userlike', 'Userlike'],
      'Chatra': ['Chatra', 'ChatraID'],
      'Pure Chat': ['purechat', 'PureChat'],
      'Help Scout': ['Beacon', 'BeaconConfig'],
      'Salesforce': ['sfdc', 'Salesforce'],
      'Microsoft': ['Microsoft', 'Dynamics365'],
      'Pandorabots': ['pandorabots', 'Pandorabots'],
      'Botpress': ['botpress', 'Botpress'],
      'Rasa': ['rasa', 'Rasa'],
      'Dialogflow': ['dialogflow', 'Dialogflow']
    },
    domSelectors: [
      '[class*="chat-widget"]',
      '[class*="chat-bubble"]',
      '[class*="chat-button"]',
      '[id*="chat"]',
      '[data-testid*="chat"]',
      '.intercom-launcher',
      '.zendesk-chat',
      '.drift-widget',
      '.crisp-client',
      '.tawk-widget',
      '.livechat-widget',
      '.hubspot-chat',
      '.freshchat-widget',
      '.tidio-widget',
      '.olark-widget',
      '.userlike-widget',
      '.chatra-widget',
      '.purechat-widget',
      '.beacon-widget',
      '.salesforce-chat',
      '.microsoft-chat',
      '.pandorabots-widget',
      '.botpress-widget',
      '.rasa-widget',
      '.dialogflow-widget'
    ],
    scriptDomains: [
      'widget.intercom.io',
      'widget.zendesk.com',
      'js.drift.com',
      'client.crisp.chat',
      'embed.tawk.to',
      'js.hs-scripts.com',
      'widget.freshchat.com',
      'code.tidio.co',
      'static.olark.com',
      'widget.userlike.com',
      'chatra.io',
      'app.purechat.com',
      'beacon.helpscout.net',
      'c.salesforce.com',
      'crm.microsoft.com',
      'pandorabots.com',
      'botpress.com',
      'rasa.com',
      'dialogflow.com'
    ],
    dataAttributes: [
      'data-intercom-target',
      'data-drift-open',
      'data-crisp-chat',
      'data-tawk-to',
      'data-hubspot-chat',
      'data-freshchat',
      'data-tidio',
      'data-olark',
      'data-userlike',
      'data-chatra',
      'data-purechat',
      'data-beacon',
      'data-salesforce',
      'data-microsoft',
      'data-pandorabots',
      'data-botpress',
      'data-rasa',
      'data-dialogflow'
    ]
  }

  async detectBulk(urls: string[], options: DetectionOptions): Promise<ChatbotDetectionResult[]> {
    const limit = pLimit(options.maxConcurrent)
    const results: ChatbotDetectionResult[] = []

    const promises = urls.map(url => 
      limit(() => this.detectSingle(url, options))
    )

    const settledResults = await Promise.allSettled(promises)
    
    settledResults.forEach((result, index) => {
      if (result.status === 'fulfilled') {
        results.push(result.value)
      } else {
        results.push({
          url: urls[index],
          hasChatbot: false,
          services: [],
          confidence: 0,
          details: { globalObjects: [], domElements: [], scripts: [], networkRequests: [] },
          error: result.reason?.message || 'Failed to process'
        })
      }
    })

    return results
  }

  private async detectSingle(url: string, options: DetectionOptions): Promise<ChatbotDetectionResult> {
    const result: ChatbotDetectionResult = {
      url,
      hasChatbot: false,
      services: [],
      confidence: 0,
      details: {
        globalObjects: [],
        domElements: [],
        scripts: [],
        networkRequests: []
      }
    }

    try {
      // Fetch the page
      const response = await axios.get(url, {
        timeout: options.timeout,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        }
      })

      const dom = new JSDOM(response.data, {
        runScripts: "dangerously",
        resources: "usable"
      })

      const document = dom.window.document
      const window = dom.window as any

      // Check global objects
      Object.entries(this.patterns.globalObjects).forEach(([service, objects]) => {
        const found = objects.some(obj => window[obj])
        if (found) {
          result.services.push(service)
          result.details.globalObjects.push(service)
          result.hasChatbot = true
        }
      })

      // Check DOM elements
      this.patterns.domSelectors.forEach(selector => {
        const elements = document.querySelectorAll(selector)
        if (elements.length > 0) {
          result.details.domElements.push(selector)
          result.hasChatbot = true
        }
      })

      // Check scripts
      const scripts = Array.from(document.scripts)
      scripts.forEach(script => {
        const src = script.src || ''
        this.patterns.scriptDomains.forEach(domain => {
          if (src.includes(domain)) {
            result.details.scripts.push(src)
            result.hasChatbot = true
          }
        })
      })

      // Check data attributes
      this.patterns.dataAttributes.forEach(attr => {
        const elements = document.querySelectorAll(`[${attr}]`)
        if (elements.length > 0) {
          result.details.domElements.push(attr)
          result.hasChatbot = true
        }
      })

      // Calculate confidence score
      let confidence = 0
      if (result.details.globalObjects.length > 0) confidence += 40
      if (result.details.scripts.length > 0) confidence += 30
      if (result.details.domElements.length > 0) confidence += 20
      if (result.details.networkRequests.length > 0) confidence += 10

      result.confidence = Math.min(confidence, 100)

      // Clean up services list (remove duplicates)
      result.services = [...new Set(result.services)]

    } catch (error) {
      result.error = error instanceof Error ? error.message : 'Unknown error'
    }

    return result
  }
}

