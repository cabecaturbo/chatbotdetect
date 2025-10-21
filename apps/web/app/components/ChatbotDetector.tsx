'use client'

import { useState } from 'react'

interface DetectionResult {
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

interface DetectionResponse {
  summary: {
    total: number
    withChatbots: number
    withoutChatbots: number
    errors: number
    services: string[]
    averageConfidence: number
  }
  results: DetectionResult[]
  timestamp: string
}

export function ChatbotDetector() {
  const [urls, setUrls] = useState('')
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState<DetectionResponse | null>(null)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setResults(null)

    try {
      const urlList = urls.split('\n').map(url => url.trim()).filter(url => url)
      
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080'}/api/detect-chatbots`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          urls: urlList,
          options: { maxConcurrent: 5, timeout: 10000 }
        })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Detection failed')
      }

      const data = await response.json()
      setResults(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
    } finally {
      setLoading(false)
    }
  }

  const exportResults = (format: 'json' | 'csv') => {
    if (!results) return

    if (format === 'json') {
      const blob = new Blob([JSON.stringify(results, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `chatbot-detection-${new Date().toISOString().split('T')[0]}.json`
      a.click()
    } else if (format === 'csv') {
      const csvContent = [
        'URL,Has Chatbot,Services,Confidence,Error',
        ...results.results.map(r => 
          `"${r.url}","${r.hasChatbot}","${r.services.join(';')}","${r.confidence}","${r.error || ''}"`
        )
      ].join('\n')
      
      const blob = new Blob([csvContent], { type: 'text/csv' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `chatbot-detection-${new Date().toISOString().split('T')[0]}.csv`
      a.click()
    }
  }

  return (
    <div className="card">
      <form onSubmit={handleSubmit} className="mb-8">
        <div className="mb-4">
          <label htmlFor="urls" className="block text-sm font-medium text-gray-700 mb-2">
            Enter URLs (one per line)
          </label>
          <textarea
            id="urls"
            value={urls}
            onChange={(e) => setUrls(e.target.value)}
            placeholder="https://example.com&#10;https://shopify.com&#10;https://stripe.com"
            className="input-field h-32"
            required
          />
          <p className="text-sm text-gray-500 mt-1">
            Enter one URL per line. Maximum 100 URLs per request.
          </p>
        </div>
        
        <button
          type="submit"
          disabled={loading}
          className="btn-primary"
        >
          {loading ? 'Detecting...' : 'Detect Chatbots'}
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
          <div className="bg-gray-50 p-4 rounded-lg">
            <h2 className="text-xl font-semibold mb-4">Detection Summary</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{results.summary.total}</div>
                <div className="text-sm text-gray-600">Total URLs</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{results.summary.withChatbots}</div>
                <div className="text-sm text-gray-600">With Chatbots</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-600">{results.summary.withoutChatbots}</div>
                <div className="text-sm text-gray-600">Without Chatbots</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-red-600">{results.summary.errors}</div>
                <div className="text-sm text-gray-600">Errors</div>
              </div>
            </div>
            
            {results.summary.services.length > 0 && (
              <div className="mt-4">
                <h3 className="font-medium mb-2">Detected Services:</h3>
                <div className="flex flex-wrap gap-2">
                  {results.summary.services.map(service => (
                    <span key={service} className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm">
                      {service}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Export buttons */}
          <div className="flex gap-2">
            <button
              onClick={() => exportResults('json')}
              className="btn-primary"
            >
              Export JSON
            </button>
            <button
              onClick={() => exportResults('csv')}
              className="btn-secondary"
            >
              Export CSV
            </button>
          </div>

          {/* Results table */}
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white border border-gray-200 rounded-lg">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">URL</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Services</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Confidence</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {results.results.map((result, index) => (
                  <tr key={index}>
                    <td className="px-4 py-2 text-sm text-gray-900 max-w-xs truncate">
                      {result.url}
                    </td>
                    <td className="px-4 py-2">
                      {result.error ? (
                        <span className="text-red-600 text-sm">Error</span>
                      ) : result.hasChatbot ? (
                        <span className="text-green-600 text-sm font-medium">✓ Chatbot</span>
                      ) : (
                        <span className="text-gray-500 text-sm">No Chatbot</span>
                      )}
                    </td>
                    <td className="px-4 py-2 text-sm">
                      {result.services.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {result.services.map(service => (
                            <span key={service} className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs">
                              {service}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </td>
                    <td className="px-4 py-2 text-sm">
                      <div className="flex items-center">
                        <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                          <div 
                            className="bg-blue-600 h-2 rounded-full" 
                            style={{ width: `${result.confidence}%` }}
                          />
                        </div>
                        <span className="text-xs text-gray-600">{result.confidence}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

