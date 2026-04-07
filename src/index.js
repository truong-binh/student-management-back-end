import express from 'express'
import path from 'path'
import serveFavicon from 'serve-favicon'
import helmet from 'helmet'

import {APP_DEBUG, NODE_ENV, PUBLIC_DIR} from './configs'

import {jsonify} from './handlers/response.handler'
export * from './configs/joi.config'
import corsHandler from './handlers/cors.handler'
import httpRequestHandler from './handlers/http-request.handler'
import standardResponseHandler from './handlers/standard-response.handler'
import limiter from './handlers/rate-limit.handler'
import notFoundHandler from './handlers/not-found.handler'

import errorHandler from './handlers/error.handler'

import routes from './routes'

import swaggerUi from 'swagger-ui-express'
import swaggerSpec from './configs/swagger'

function createApp() {
    const app = express()

    // ===== Response helper =====
    app.response.jsonify = jsonify

    // ===== App config =====
    app.set('env', NODE_ENV)
    app.set('trust proxy', 1)

    // ===== Middleware =====
    app.use(corsHandler)

    if (APP_DEBUG) {
        app.use(httpRequestHandler)
    }

    // Normalize all `res.json(...)` output to a consistent API contract
    app.use(standardResponseHandler)

    app.use(serveFavicon(path.join(PUBLIC_DIR, 'favicon.ico')))
    app.use('/static', express.static(PUBLIC_DIR))

    app.use(limiter)
    app.use(helmet())

    app.use(express.json({ limit: '50mb' }))
    app.use(express.urlencoded({ limit: '50mb', extended: true }))

    // Swagger

    app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec))

    // ===== Routes =====
    routes(app)

    // ===== Not found =====
    app.use(notFoundHandler)

    // ===== Error handler =====
    app.use(errorHandler)

    return app
}

export default createApp
