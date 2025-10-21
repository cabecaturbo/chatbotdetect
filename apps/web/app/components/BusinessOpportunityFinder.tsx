'use client'

import { useState, useEffect } from 'react'

interface Business {
  name: string
  address: string
  phone?: string
  website?: string
  rating?: number
  placeId: string
  latitude: number
  longitude: number
  businessType: string
}

interface OpportunityResult {
  business: Business
  hasChatbot: boolean
  confidence: number
  services: string[]
  website: string
  opportunity: boolean
  error?: string
}

interface OpportunityResponse {
  summary: {
    totalBusinesses: number
    withWebsites: number
    opportunities: number
    errors: number
    businessType: string
    zipCode: string
    radius: number
  }
  results: OpportunityResult[]
  timestamp: string
}

const BUSINESS_TYPES = [
  { value: 'restaurant', label: 'Restaurants' },
  { value: 'dentist', label: 'Dentists' },
  { value: 'lawyer', label: 'Lawyers' },
  { value: 'accountant', label: 'Accountants' },
  { value: 'plumber', label: 'Plumbers' },
  { value: 'electrician', label: 'Electricians' },
  { value: 'hair_salon', label: 'Hair Salons' },
  { value: 'auto_repair', label: 'Auto Repair' },
  { value: 'real_estate', label: 'Real Estate' },
  { value: 'insurance', label: 'Insurance' },
  { value: 'fitness', label: 'Fitness/Gym' },
  { value: 'retail', label: 'Retail Stores' },
  { value: 'medical', label: 'Medical' },
  { value: 'veterinary', label: 'Veterinary' },
  { value: 'cleaning', label: 'Cleaning Services' },
  { value: 'landscaping', label: 'Landscaping' },
  { value: 'photography', label: 'Photography' },
  { value: 'wedding', label: 'Wedding Services' },
  { value: 'funeral', label: 'Funeral Services' },
  { value: 'pet_grooming', label: 'Pet Grooming' }
]

export function BusinessOpportunityFinder() {
  const [businessType, setBusinessType] = useState('')
  const [zipCode, setZipCode] = useState('')
  const [radius, setRadius] = useState(10)
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState<OpportunityResponse | null>(null)
  const [error, setError] = useState('')
  const [zipCodeValid, setZipCodeValid] = useState<boolean | null>(null)

  // Validate zip code as user types
  useEffect(() => {
    if (zipCode.length === 5 && /^\d{5}$/.test(zipCode)) {
      validateZipCode(zipCode)
    } else {
      setZipCodeValid(null)
    }
  }, [zipCode])

  const validateZipCode = async (zip: string) => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080'}/api/opportunities/validate-zipcode`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ zipCode: zip })
      })
      
      if (response.ok) {
        const data = await response.json()
        setZipCodeValid(data.isValid)
      } else {
        setZipCodeValid(false)
      }
    } catch {
      setZipCodeValid(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setResults(null)

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080'}/api/opportunities/discover`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessType,
          zipCode,
          radius,
          maxResults: 20,
          includeDetails: true
        })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Discovery failed')
      }

      const data = await response.json()
      setResults(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
    } finally {
      setLoading(false)
    }
  }

  const exportOpportunities = (format: 'json' | 'csv') => {
    if (!results) return

    const opportunities = results.results.filter(r => r.opportunity && !r.error)

    if (format === 'json') {
      const blob = new Blob([JSON.stringify(opportunities, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `opportunities-${businessType}-${zipCode}-${new Date().toISOString().split('T')[0]}.json`
      a.click()
    } else if (format === 'csv') {
      const csvContent = [
        'Business Name,Address,Phone,Website,Rating,Opportunity',
        ...opportunities.map(r => 
          `"${r.business.name}","${r.business.address}","${r.business.phone || ''}","${r.business.website || ''}","${r.business.rating || ''}","Yes"`
        )
      ].join('\n')
      
      const blob = new Blob([csvContent], { type: 'text/csv' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `opportunities-${businessType}-${zipCode}-${new Date().toISOString().split('T')[0]}.csv`
      a.click()
    }
  }

  return (
    <div className="card">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          🎯 Find Sales Opportunities
        </h2>
        <p className="text-gray-600">
          Discover local businesses without chatbots - perfect leads for your sales team!
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label htmlFor="businessType" className="block text-sm font-medium text-gray-700 mb-2">
              Business Type
            </label>
            <select
              id="businessType"
              value={businessType}
              onChange={(e) => setBusinessType(e.target.value)}
              className="input-field"
              required
            >
              <option value="">Select business type...</option>
              {BUSINESS_TYPES.map(type => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="zipCode" className="block text-sm font-medium text-gray-700 mb-2">
              Zip Code
            </label>
            <div className="relative">
              <input
                id="zipCode"
                type="text"
                value={zipCode}
                onChange={(e) => setZipCode(e.target.value.replace(/\D/g, '').slice(0, 5))}
                placeholder="90210"
                className={`input-field ${zipCodeValid === false ? 'border-red-500' : zipCodeValid === true ? 'border-green-500' : ''}`}
                required
              />
              {zipCodeValid === true && (
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-green-500">
                  ✓
                </div>
              )}
              {zipCodeValid === false && (
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-red-500">
                  ✗
                </div>
              )}
            </div>
            {zipCodeValid === false && (
              <p className="text-red-500 text-sm mt-1">Invalid zip code</p>
            )}
          </div>
        </div>

        <div className="mb-4">
          <label htmlFor="radius" className="block text-sm font-medium text-gray-700 mb-2">
            Search Radius: {radius} miles
          </label>
          <input
            id="radius"
            type="range"
            min="1"
            max="25"
            value={radius}
            onChange={(e) => setRadius(Number(e.target.value))}
            className="w-full"
          />
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>1 mile</span>
            <span>25 miles</span>
          </div>
        </div>
        
        <button
          type="submit"
          disabled={loading || !businessType || !zipCode || zipCodeValid === false}
          className="btn-primary"
        >
          {loading ? '🔍 Finding Opportunities...' : '🎯 Find Opportunities'}
        </button>
      </form>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {results && (
        <div className="space-y-6">
          {/* Summary */}
          <div className="bg-gradient-to-r from-blue-50 to-green-50 p-6 rounded-lg border">
            <h3 className="text-xl font-semibold mb-4 text-gray-900">
              🎉 Discovery Results
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{results.summary.totalBusinesses}</div>
                <div className="text-sm text-gray-600">Total Businesses</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">{results.summary.withWebsites}</div>
                <div className="text-sm text-gray-600">With Websites</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{results.summary.opportunities}</div>
                <div className="text-sm text-gray-600">🎯 Opportunities</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-red-600">{results.summary.errors}</div>
                <div className="text-sm text-gray-600">Errors</div>
              </div>
            </div>
            
            <div className="mt-4 p-3 bg-white rounded border">
              <p className="text-sm text-gray-600">
                <strong>{results.summary.businessType}</strong> businesses within <strong>{results.summary.radius} miles</strong> of <strong>{results.summary.zipCode}</strong>
              </p>
            </div>
          </div>

          {/* Export buttons */}
          {results.summary.opportunities > 0 && (
            <div className="flex gap-2">
              <button
                onClick={() => exportOpportunities('json')}
                className="btn-primary"
              >
                📄 Export JSON
              </button>
              <button
                onClick={() => exportOpportunities('csv')}
                className="btn-secondary"
              >
                📊 Export CSV
              </button>
            </div>
          )}

          {/* Opportunities list */}
          {results.summary.opportunities > 0 ? (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900">
                🎯 Sales Opportunities ({results.summary.opportunities})
              </h3>
              <div className="grid gap-4">
                {results.results
                  .filter(r => r.opportunity && !r.error)
                  .map((result, index) => (
                    <div key={index} className="bg-green-50 border border-green-200 rounded-lg p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h4 className="font-semibold text-gray-900 mb-1">
                            ✅ {result.business.name}
                          </h4>
                          <p className="text-sm text-gray-600 mb-2">
                            📍 {result.business.address}
                          </p>
                          {result.business.phone && (
                            <p className="text-sm text-gray-600 mb-1">
                              📞 {result.business.phone}
                            </p>
                          )}
                          {result.business.website && (
                            <p className="text-sm text-gray-600 mb-1">
                              🌐 <a href={result.business.website} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                                {result.business.website}
                              </a>
                            </p>
                          )}
                          {result.business.rating && (
                            <p className="text-sm text-gray-600">
                              ⭐ {result.business.rating}/5
                            </p>
                          )}
                        </div>
                        <div className="ml-4 text-right">
                          <div className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs font-medium">
                            No Chatbot
                          </div>
                          <div className="text-xs text-gray-500 mt-1">
                            Confidence: {result.confidence}%
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="text-6xl mb-4">😔</div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                No Opportunities Found
              </h3>
              <p className="text-gray-600">
                All businesses in this area already have chatbots, or there were no businesses with websites found.
              </p>
            </div>
          )}

          {/* All results (for debugging) */}
          {results.summary.opportunities > 0 && (
            <details className="mt-6">
              <summary className="cursor-pointer text-sm font-medium text-gray-700 mb-2">
                View All Results ({results.results.length})
              </summary>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {results.results.map((result, index) => (
                  <div key={index} className={`p-3 rounded border ${
                    result.opportunity ? 'bg-green-50 border-green-200' : 
                    result.hasChatbot ? 'bg-yellow-50 border-yellow-200' : 
                    'bg-gray-50 border-gray-200'
                  }`}>
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="font-medium">{result.business.name}</span>
                        <span className="text-sm text-gray-600 ml-2">
                          {result.business.website}
                        </span>
                      </div>
                      <div className="text-xs">
                        {result.opportunity ? (
                          <span className="text-green-600">✅ Opportunity</span>
                        ) : result.hasChatbot ? (
                          <span className="text-yellow-600">🤖 Has Chatbot</span>
                        ) : (
                          <span className="text-gray-500">❌ No Website</span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </details>
          )}
        </div>
      )}
    </div>
  )
}
