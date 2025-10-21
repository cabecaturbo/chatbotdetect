# API Reference

## Base URL

```
http://localhost:8080/api
```

## Authentication

Currently no authentication required. Rate limiting applies.

## Endpoints

### POST /detect-chatbots

Detect chatbots across multiple websites.

**Request Body:**
```typescript
interface BulkDetectionRequest {
  urls: string[]                    // Array of URLs to scan
  options?: {
    maxConcurrent?: number          // Max concurrent requests (default: 5)
    timeout?: number              // Request timeout in ms (default: 10000)
    includeDetails?: boolean      // Include detailed detection info (default: false)
  }
}
```

**Response:**
```typescript
interface DetectionResponse {
  summary: {
    total: number                  // Total URLs processed
    withChatbots: number          // URLs with chatbots detected
    withoutChatbots: number       // URLs without chatbots
    errors: number                // URLs that failed to process
    services: string[]            // Unique services detected
    averageConfidence: number     // Average confidence score
  }
  results: DetectionResult[]      // Individual results for each URL
  timestamp: string              // ISO timestamp of detection
}

interface DetectionResult {
  url: string                     // The URL that was scanned
  hasChatbot: boolean            // Whether a chatbot was detected
  services: string[]             // List of detected services
  confidence: number             // Confidence score (0-100)
  details: {
    globalObjects: string[]      // Services detected via global objects
    domElements: string[]        // DOM selectors that matched
    scripts: string[]           // Script sources that matched
    networkRequests: string[]   // Network requests that matched
  }
  error?: string                 // Error message if detection failed
}
```

**Example Request:**
```bash
curl -X POST http://localhost:8080/api/detect-chatbots \
  -H "Content-Type: application/json" \
  -d '{
    "urls": ["https://example.com", "https://shopify.com"],
    "options": {
      "maxConcurrent": 5,
      "timeout": 10000,
      "includeDetails": true
    }
  }'
```

**Example Response:**
```json
{
  "summary": {
    "total": 2,
    "withChatbots": 1,
    "withoutChatbots": 1,
    "errors": 0,
    "services": ["Intercom"],
    "averageConfidence": 85.5
  },
  "results": [
    {
      "url": "https://example.com",
      "hasChatbot": true,
      "services": ["Intercom"],
      "confidence": 90,
      "details": {
        "globalObjects": ["Intercom"],
        "domElements": [".intercom-launcher"],
        "scripts": ["https://widget.intercom.io/widget.js"],
        "networkRequests": []
      }
    },
    {
      "url": "https://shopify.com",
      "hasChatbot": false,
      "services": [],
      "confidence": 0,
      "details": {
        "globalObjects": [],
        "domElements": [],
        "scripts": [],
        "networkRequests": []
      }
    }
  ],
  "timestamp": "2024-01-01T12:00:00.000Z"
}
```

### GET /health

Health check endpoint.

**Response:**
```json
{
  "status": "ok",
  "service": "ChatbotDetect API",
  "version": "1.0.0",
  "timestamp": "2024-01-01T12:00:00.000Z",
  "uptime": 123.456
}
```

### GET /services

List all supported chatbot services.

**Response:**
```json
{
  "services": [
    "Intercom",
    "Zendesk",
    "Drift",
    "Crisp",
    "Tawk.to",
    "LiveChat",
    "HubSpot",
    "Freshchat",
    "Tidio",
    "Olark",
    "Userlike",
    "Chatra",
    "Pure Chat",
    "Help Scout",
    "Salesforce",
    "Microsoft",
    "Pandorabots",
    "Botpress",
    "Rasa",
    "Dialogflow"
  ],
  "count": 20,
  "lastUpdated": "2024-01-01T12:00:00.000Z"
}
```

## Error Responses

### 400 Bad Request
```json
{
  "error": "URLs array is required"
}
```

### 500 Internal Server Error
```json
{
  "error": "Internal server error"
}
```

## Rate Limits

- Maximum 100 URLs per request
- No authentication required
- Respectful scraping with configurable timeouts

## Supported Services

The API can detect the following chatbot services:

| Service | Detection Method | Confidence |
|---------|------------------|------------|
| Intercom | Global objects, DOM elements, scripts | High |
| Zendesk | Global objects, DOM elements, scripts | High |
| Drift | Global objects, DOM elements, scripts | High |
| Crisp | Global objects, DOM elements, scripts | High |
| Tawk.to | Global objects, DOM elements, scripts | High |
| LiveChat | Global objects, DOM elements, scripts | High |
| HubSpot | Global objects, DOM elements, scripts | High |
| Freshchat | Global objects, DOM elements, scripts | High |
| Tidio | Global objects, DOM elements, scripts | High |
| Olark | Global objects, DOM elements, scripts | High |
| Userlike | Global objects, DOM elements, scripts | High |
| Chatra | Global objects, DOM elements, scripts | High |
| Pure Chat | Global objects, DOM elements, scripts | High |
| Help Scout | Global objects, DOM elements, scripts | High |
| Salesforce | Global objects, DOM elements, scripts | High |
| Microsoft | Global objects, DOM elements, scripts | High |
| Pandorabots | Global objects, DOM elements, scripts | High |
| Botpress | Global objects, DOM elements, scripts | High |
| Rasa | Global objects, DOM elements, scripts | High |
| Dialogflow | Global objects, DOM elements, scripts | High |

## Confidence Scoring

The confidence score is calculated based on the detection methods:

- **Global Objects**: 40 points (most reliable)
- **Script Sources**: 30 points (very reliable)
- **DOM Elements**: 20 points (moderately reliable)
- **Network Requests**: 10 points (least reliable)

Maximum confidence: 100%

