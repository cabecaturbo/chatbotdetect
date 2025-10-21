export function Header() {
  return (
    <header className="bg-white shadow-sm border-b">
      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">CD</span>
            </div>
            <h1 className="text-xl font-bold text-gray-900">ChatbotDetect</h1>
          </div>
          
          <nav className="hidden md:flex space-x-6">
            <a href="/" className="text-gray-600 hover:text-gray-900">Home</a>
            <a href="/opportunities" className="text-gray-600 hover:text-gray-900">Opportunities</a>
            <a href="#services" className="text-gray-600 hover:text-gray-900">Services</a>
            <a href="#api" className="text-gray-600 hover:text-gray-900">API</a>
          </nav>
        </div>
      </div>
    </header>
  )
}

