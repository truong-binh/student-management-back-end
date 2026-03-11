import cors from 'cors'

import { APP_URL_CLIENT, APP_URL_API } from '@/configs'

export default cors({
    origin: function (origin, callback) {
        // Loại bỏ dấu / ở cuối nếu có
        const normalize = (url) => url ? url.replace(/\/$/, '') : url
        const allowedOrigins = [
            normalize(APP_URL_CLIENT),
            normalize(APP_URL_API),
            'http://localhost:3000'
        ]
        if (!origin) return callback(null, true)

        if (allowedOrigins.includes(normalize(origin))) {
            callback(null, true)
        } else {

            callback(new Error('Not allowed by CORS'))

        }

    },

    credentials: true,
})

