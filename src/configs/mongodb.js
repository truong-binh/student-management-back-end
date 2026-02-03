import mongoose from 'mongoose'
import { MONGODB_URI } from './constants'

const mongodb = {
    connect: async () => {
        try {
            await mongoose.connect(MONGODB_URI)
            console.log('✅ MongoDB connected')
        } catch (error) {
            console.error('❌ MongoDB connection failed:', error.message)
            process.exit(1)
        }
    },
}

export default mongodb
