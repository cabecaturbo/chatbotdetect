# Setup Guide

## Prerequisites

- Node.js 18+
- npm or yarn
- Google Cloud Platform account
- Google Places API key
- Google Maps API key

## Google API Setup

### 1. Create Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable billing (required for Places API)

### 2. Enable Required APIs

Enable these APIs in your Google Cloud project:

- **Places API** (for business discovery)
- **Maps JavaScript API** (for geocoding)
- **Geocoding API** (for zip code validation)

### 3. Create API Keys

1. Go to "Credentials" in Google Cloud Console
2. Click "Create Credentials" → "API Key"
3. Create two separate API keys:
   - One for Places API
   - One for Maps/Geocoding API

### 4. Restrict API Keys (Recommended)

For security, restrict your API keys:

**Places API Key:**
- Application restrictions: HTTP referrers
- API restrictions: Places API only

**Maps API Key:**
- Application restrictions: HTTP referrers  
- API restrictions: Maps JavaScript API, Geocoding API

## Installation

### 1. Clone and Install

```bash
git clone <your-repo>
cd chatbotdetect
npm install
```

### 2. Environment Setup

```bash
# Copy environment file
cp env.example .env

# Edit .env with your API keys
GOOGLE_PLACES_API_KEY=your_places_api_key_here
GOOGLE_MAPS_API_KEY=your_maps_api_key_here
```

### 3. Start Development

```bash
# Start both API and web interface
npm run dev

# Or start individually
npm run dev:api    # API server on :8080
npm run dev:web     # Web interface on :3000
```

## Usage

### Web Interface

1. Open http://localhost:3000
2. Go to "Opportunities" tab
3. Select business type (restaurants, dentists, etc.)
4. Enter zip code
5. Set search radius
6. Click "Find Opportunities"
7. Export results as CSV/JSON

### API Usage

```bash
# Find opportunities
curl -X POST http://localhost:8080/api/opportunities/discover \
  -H "Content-Type: application/json" \
  -d '{
    "businessType": "restaurant",
    "zipCode": "90210",
    "radius": 10,
    "maxResults": 20
  }'

# Get business types
curl http://localhost:8080/api/opportunities/business-types

# Validate zip code
curl -X POST http://localhost:8080/api/opportunities/validate-zipcode \
  -H "Content-Type: application/json" \
  -d '{"zipCode": "90210"}'
```

## Business Types Supported

- `restaurant` - Restaurants
- `dentist` - Dentists
- `lawyer` - Lawyers
- `accountant` - Accountants
- `plumber` - Plumbers
- `electrician` - Electricians
- `hair_salon` - Hair Salons
- `auto_repair` - Auto Repair
- `real_estate` - Real Estate
- `insurance` - Insurance
- `fitness` - Fitness/Gym
- `retail` - Retail Stores
- `medical` - Medical
- `veterinary` - Veterinary
- `cleaning` - Cleaning Services
- `landscaping` - Landscaping
- `photography` - Photography
- `wedding` - Wedding Services
- `funeral` - Funeral Services
- `pet_grooming` - Pet Grooming

## Cost Considerations

### Google Places API Pricing

- **Places Nearby Search**: $0.017 per request
- **Place Details**: $0.017 per request
- **Geocoding**: $0.005 per request

### Example Costs

- 20 businesses × 2 requests = 40 requests = ~$0.68
- 100 businesses × 2 requests = 200 requests = ~$3.40

### Cost Optimization

1. **Limit results**: Use `maxResults` parameter
2. **Cache results**: Store results to avoid re-scanning
3. **Batch processing**: Process multiple zip codes together
4. **Free alternatives**: Consider Yelp Fusion API for testing

## Troubleshooting

### Common Issues

**"Invalid API key"**
- Check API key is correct
- Ensure APIs are enabled
- Verify billing is enabled

**"ZERO_RESULTS"**
- Try different business type
- Increase search radius
- Check zip code is valid

**"OVER_QUERY_LIMIT"**
- You've exceeded API quota
- Wait for quota to reset
- Check billing limits

**"REQUEST_DENIED"**
- API restrictions too strict
- Check referrer restrictions
- Verify API is enabled

### Debug Mode

Enable debug logging:

```bash
# Set debug environment variable
DEBUG=chatbotdetect:* npm run dev
```

### Rate Limiting

The system includes built-in rate limiting:
- Maximum 5 concurrent requests
- 10-second timeout per request
- Respectful scraping practices

## Production Deployment

### Environment Variables

```bash
# Production environment
NODE_ENV=production
PORT=8080
GOOGLE_PLACES_API_KEY=your_production_key
GOOGLE_MAPS_API_KEY=your_production_key
```

### Security

1. **Restrict API keys** to your domain
2. **Use environment variables** for secrets
3. **Enable CORS** for your domain only
4. **Rate limit** API endpoints
5. **Monitor usage** and costs

### Scaling

For high-volume usage:
1. **Database caching** for business data
2. **Redis** for session storage
3. **Queue system** for batch processing
4. **CDN** for static assets
5. **Load balancing** for multiple instances

## Support

- Check logs in console for errors
- Verify API keys are working
- Test with small radius first
- Monitor Google Cloud Console for quota usage
