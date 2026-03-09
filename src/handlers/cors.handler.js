import cors from 'cors'

import { APP_URL_CLIENT, APP_URL_API } from '@/configs'

export default cors({
    origin: function (origin, callback) {

        const allowedOrigins = [

            APP_URL_CLIENT,
            APP_URL_API

        ]
        if (!origin) return callback(null, true)
        if (allowedOrigins.includes(origin)) {
            callback(null, true)
        } else {

            callback(new Error('Not allowed by CORS'))

        }

    },

    credentials: true,
})

