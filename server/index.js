import express from 'express'
import cors from 'cors'
import authRouter from './routes/authRoutes.js'
import { checkDatabaseConnection } from './lib/db.js'

const app = express()
app.use(cors())
app.use(express.json())

app.get('/health', async (_req, res) => {
    try {
        await checkDatabaseConnection()
        return res.status(200).json({ status: 'ok', database: 'connected' })
    } catch (error) {
        console.error('Database healthcheck failed:', error)
        return res.status(503).json({ status: 'error', database: 'disconnected' })
    }
})

app.use('/auth' , authRouter)
const PORT = process.env.PORT || 3000
app.listen(PORT , ()=> {
    console.log(`server running on port ${PORT}`)
})