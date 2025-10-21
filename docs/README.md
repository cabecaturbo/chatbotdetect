# ChatbotDetect Documentation

## Overview

ChatbotDetect is a comprehensive system for detecting chatbots across multiple websites. It supports 20+ popular chatbot services and provides detailed analysis with confidence scoring.

## Architecture

```
chatbotdetect/
├── apps/
│   ├── api/          # Node.js API server
│   └── web/          # Next.js web interface
├── docs/             # Documentation
├── archive/          # Legacy code
└── package.json      # Root package configuration
```

## API Documentation

### Endpoints

#### POST /api/detect-chatbots
Bulk chatbot detection endpoint.

**Request Body:**
```json
{
  "urls": ["https://example.com", "https://shopify.com"],
  "options": {
    "maxConcurrent": 5,
    "timeout": 10000,
    "includeDetails": false
  }
}
```

**Response:**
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
  "results": [...],
  "timestamp": "2024-01-01T12:00:00Z"
}
```

#### GET /api/health
Health check endpoint.

#### GET /api/services
List supported chatbot services.

## Supported Services

- Intercom
- Zendesk Chat
- Drift
- Crisp
- Tawk.to
- LiveChat
- HubSpot
- Freshchat
- Tidio
- Olark
- Userlike
- Chatra
- Pure Chat
- Help Scout
- Salesforce
- Microsoft
- Pandorabots
- Botpress
- Rasa
- Dialogflow

## Detection Methods

1. **Global Objects**: Checks for service-specific JavaScript objects
2. **DOM Elements**: Scans for chat widget elements
3. **Script Sources**: Identifies chatbot service scripts
4. **Data Attributes**: Looks for chatbot-specific attributes

## Confidence Scoring

- Global Objects: 40 points
- Script Sources: 30 points
- DOM Elements: 20 points
- Network Requests: 10 points

Maximum confidence: 100%

## Rate Limiting

- Maximum 100 URLs per request
- Configurable concurrency (default: 5)
- Respectful timeouts (default: 10 seconds)

## Error Handling

- Graceful handling of failed requests
- Detailed error messages
- Retry mechanisms for transient failures

## Development

### Prerequisites

- Node.js 18+
- npm or yarn

### Setup

1. Clone the repository
2. Install dependencies: `npm install`
3. Copy `.env.example` to `.env`
4. Start development servers: `npm run dev`

### Environment Variables

```env
# API Server
PORT=8080
NODE_ENV=development

# Web Interface
NEXT_PUBLIC_API_URL=http://localhost:8080
```

## Deployment

### Production Build

```bash
npm run build
npm start
```

### Docker

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 8080
CMD ["npm", "start"]
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## License

MIT License - see LICENSE file for details.

