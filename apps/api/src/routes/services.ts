import { Router, Request, Response } from 'express'

const router = Router()

const supportedServices = [
  'Intercom',
  'Zendesk',
  'Drift',
  'Crisp',
  'Tawk.to',
  'LiveChat',
  'HubSpot',
  'Freshchat',
  'Tidio',
  'Olark',
  'Userlike',
  'Chatra',
  'Pure Chat',
  'Help Scout',
  'Salesforce',
  'Microsoft',
  'Pandorabots',
  'Botpress',
  'Rasa',
  'Dialogflow'
]

router.get('/', (req: Request, res: Response) => {
  res.json({
    services: supportedServices,
    count: supportedServices.length,
    lastUpdated: new Date().toISOString()
  })
})

export { router as servicesRouter }

