import axios from 'axios'

export interface Business {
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

export interface BusinessDiscoveryOptions {
  businessType: string
  zipCode: string
  radius: number // in miles
  maxResults?: number
}

export interface OpportunityResult {
  business: Business
  hasChatbot: boolean
  confidence: number
  services: string[]
  website: string
  opportunity: boolean // true if NO chatbot
  error?: string
}

export class BusinessDiscovery {
  private googlePlacesApiKey: string
  private googleMapsApiKey: string

  constructor() {
    this.googlePlacesApiKey = process.env.GOOGLE_PLACES_API_KEY || ''
    this.googleMapsApiKey = process.env.GOOGLE_MAPS_API_KEY || ''
  }

  async findBusinesses(options: BusinessDiscoveryOptions): Promise<Business[]> {
    try {
      // Convert zip code to coordinates
      const location = await this.getLocationFromZip(options.zipCode)
      
      // Search Google Places
      const response = await axios.get('https://maps.googleapis.com/maps/api/place/nearbysearch/json', {
        params: {
          key: this.googlePlacesApiKey,
          location: `${location.lat},${location.lng}`,
          radius: options.radius * 1609, // Convert miles to meters
          type: this.mapBusinessTypeToGoogleType(options.businessType),
          keyword: options.businessType
        }
      })

      if (response.data.status !== 'OK') {
        throw new Error(`Google Places API error: ${response.data.status}`)
      }

      const businesses = await this.enrichBusinessData(response.data.results.slice(0, options.maxResults || 20))
      return businesses

    } catch (error) {
      console.error('Business discovery error:', error)
      throw new Error('Failed to discover businesses')
    }
  }

  private async getLocationFromZip(zipCode: string): Promise<{ lat: number; lng: number }> {
    try {
      const response = await axios.get('https://maps.googleapis.com/maps/api/geocode/json', {
        params: {
          key: this.googleMapsApiKey,
          address: zipCode
        }
      })

      if (response.data.status !== 'OK' || !response.data.results.length) {
        throw new Error('Invalid zip code')
      }

      const location = response.data.results[0].geometry.location
      return { lat: location.lat, lng: location.lng }
    } catch (error) {
      throw new Error('Failed to get location from zip code')
    }
  }

  private mapBusinessTypeToGoogleType(businessType: string): string {
    const typeMapping: Record<string, string> = {
      'restaurant': 'restaurant',
      'dentist': 'dentist',
      'lawyer': 'lawyer',
      'accountant': 'accountant',
      'plumber': 'plumber',
      'electrician': 'electrician',
      'hair_salon': 'hair_care',
      'auto_repair': 'car_repair',
      'real_estate': 'real_estate_agency',
      'insurance': 'insurance_agency',
      'fitness': 'gym',
      'retail': 'store',
      'medical': 'doctor',
      'veterinary': 'veterinary_care',
      'cleaning': 'laundry',
      'landscaping': 'landscaping',
      'photography': 'photographer',
      'wedding': 'wedding_planning',
      'funeral': 'funeral_home',
      'pet_grooming': 'pet_groomer'
    }

    return typeMapping[businessType] || businessType
  }

  private async enrichBusinessData(places: any[]): Promise<Business[]> {
    const businesses: Business[] = []

    for (const place of places) {
      try {
        // Get detailed information for each place
        const detailsResponse = await axios.get('https://maps.googleapis.com/maps/api/place/details/json', {
          params: {
            key: this.googlePlacesApiKey,
            place_id: place.place_id,
            fields: 'name,formatted_address,formatted_phone_number,website,rating,geometry'
          }
        })

        if (detailsResponse.data.status === 'OK') {
          const details = detailsResponse.data.result
          const business: Business = {
            name: details.name || place.name,
            address: details.formatted_address || place.vicinity,
            phone: details.formatted_phone_number,
            website: details.website,
            rating: details.rating,
            placeId: place.place_id,
            latitude: details.geometry?.location?.lat || place.geometry?.location?.lat,
            longitude: details.geometry?.location?.lng || place.geometry?.location?.lng,
            businessType: place.types?.[0] || 'establishment'
          }

          businesses.push(business)
        }
      } catch (error) {
        console.error(`Error enriching business data for ${place.name}:`, error)
        // Continue with other businesses
      }
    }

    return businesses
  }

  getSupportedBusinessTypes(): string[] {
    return [
      'restaurant',
      'dentist',
      'lawyer',
      'accountant',
      'plumber',
      'electrician',
      'hair_salon',
      'auto_repair',
      'real_estate',
      'insurance',
      'fitness',
      'retail',
      'medical',
      'veterinary',
      'cleaning',
      'landscaping',
      'photography',
      'wedding',
      'funeral',
      'pet_grooming'
    ]
  }

  async validateZipCode(zipCode: string): Promise<boolean> {
    try {
      await this.getLocationFromZip(zipCode)
      return true
    } catch {
      return false
    }
  }
}
