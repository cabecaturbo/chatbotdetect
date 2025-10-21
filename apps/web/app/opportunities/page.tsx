import { BusinessOpportunityFinder } from '../../components/BusinessOpportunityFinder'
import { Header } from '../../components/Header'
import { Footer } from '../../components/Footer'

export default function OpportunitiesPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            🎯 Sales Opportunities
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Discover local businesses without chatbots - perfect leads for your sales team! 
            Find restaurants, dentists, lawyers, and more in any zip code.
          </p>
        </div>
        
        <BusinessOpportunityFinder />
      </main>
      <Footer />
    </div>
  )
}
