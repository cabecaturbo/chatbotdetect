export function Footer() {
  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="text-lg font-semibold mb-4">ChatbotDetect</h3>
            <p className="text-gray-400">
              Comprehensive chatbot detection across multiple websites with detailed analysis and export capabilities.
            </p>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold mb-4">Features</h3>
            <ul className="space-y-2 text-gray-400">
              <li>Bulk detection</li>
              <li>20+ services supported</li>
              <li>Confidence scoring</li>
              <li>Export to JSON/CSV</li>
            </ul>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold mb-4">API</h3>
            <ul className="space-y-2 text-gray-400">
              <li>REST API endpoints</li>
              <li>Rate limiting</li>
              <li>Error handling</li>
              <li>Health monitoring</li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
          <p>&copy; 2024 ChatbotDetect. Built for reliable chatbot detection.</p>
        </div>
      </div>
    </footer>
  )
}

