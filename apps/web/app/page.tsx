'use client'

import { useState } from 'react'
import { ChatbotDetector } from '../components/ChatbotDetector'
import { BusinessOpportunityFinder } from '../components/BusinessOpportunityFinder'
import { Header } from '../components/Header'
import { Footer } from '../components/Footer'

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Bulk Chatbot Detection
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Detect chatbots across multiple websites with confidence scoring, detailed analysis, 
            and export capabilities. Supports 20+ popular chatbot services.
          </p>
        </div>
        
        <div className="space-y-12">
          <BusinessOpportunityFinder />
          <div className="border-t pt-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Direct Chatbot Detection
            </h2>
            <p className="text-gray-600 mb-6">
              Or scan specific URLs directly for chatbot detection.
            </p>
            <ChatbotDetector />
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}

