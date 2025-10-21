import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import dotenv from 'dotenv'
import { detectChatbotsRouter } from './routes/detect'
import { healthRouter } from './routes/health'
import { servicesRouter } from './routes/services'
import { opportunitiesRouter } from './routes/opportunities'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 8080

// Middleware
app.use(helmet())
app.use(cors())
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true }))

// Routes
app.use('/api/detect-chatbots', detectChatbotsRouter)
app.use('/api/health', healthRouter)
app.use('/api/services', servicesRouter)
app.use('/api/opportunities', opportunitiesRouter)

// Error handling middleware
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error:', err)
  res.status(500).json({ error: 'Internal server error' })
})

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Route not found' })
})

app.listen(PORT, () => {
  console.log(`🚀 ChatbotDetect API running on port ${PORT}`)
  console.log(`📊 Health check: http://localhost:${PORT}/api/health`)
  console.log(`🔍 Detection endpoint: http://localhost:${PORT}/api/detect-chatbots`)
})

