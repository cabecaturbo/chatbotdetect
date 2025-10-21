# ChatbotDetect Monorepo

This repository contains a comprehensive chatbot detection system with a REST API (`apps/api`) and a web interface (`apps/web`). The system can detect 20+ popular chatbot services across multiple websites in bulk.

## Quick start

1. Copy `.env.example` to `.env` and fill values
2. Install dependencies
3. Start both apps

```bash
npm install
npm run dev
```

API runs on :8080, Web interface on :3000 (Next.js). See `apps/api/src/routes` for endpoints.

## Features

### 🎯 **Sales Opportunity Discovery**
- **Business Discovery**: Find local businesses by type and location
- **Lead Generation**: Identify businesses without chatbots
- **Geographic Targeting**: Search by zip code with radius control
- **20+ Business Types**: Restaurants, dentists, lawyers, and more
- **Export Leads**: CSV/JSON export for sales teams

### 🔍 **Chatbot Detection**
- **Bulk Detection**: Scan multiple websites simultaneously
- **20+ Services**: Detects Intercom, Zendesk, Drift, Crisp, and more
- **Confidence Scoring**: Provides reliability scores for each detection
- **Export Options**: JSON and CSV export capabilities
- **Rate Limiting**: Respectful scraping with configurable limits
- **Error Handling**: Graceful handling of failed requests

## API Endpoints

### Chatbot Detection
- `POST /api/detect-chatbots` - Bulk chatbot detection
- `GET /api/health` - Health check
- `GET /api/services` - List supported chatbot services

### Sales Opportunities
- `POST /api/opportunities/discover` - Find businesses without chatbots
- `GET /api/opportunities/business-types` - List supported business types
- `POST /api/opportunities/validate-zipcode` - Validate zip codes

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
- And more...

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

