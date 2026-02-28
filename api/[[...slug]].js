/**
 * Vercel serverless handler: mọi request /api, /api/* → Express app.
 * Chạy sau khi npm run build (output trong build/).
 */
const mongoose = require('mongoose')

let cachedApp = null

function getApp() {
    if (cachedApp) return cachedApp
    const createApp = require('../build/index.js').default
    cachedApp = createApp()
    return cachedApp
}

async function ensureMongo() {
    if (mongoose.connection.readyState === 1) return
    const { MONGODB_URI } = require('../build/configs/constants.js')
    await mongoose.connect(MONGODB_URI)
}

module.exports = async function handler(req, res) {
    await ensureMongo()
    const app = getApp()
    if (req.url === '/api' || req.url === '/api/') req.url = '/'
    return app(req, res)
}
