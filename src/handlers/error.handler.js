import {APP_DEBUG} from '@/configs'
import {normalizeError} from '@/utils/helpers'
import statuses from 'statuses'

export default function errorHandler(err, req, res, _next) {
    const status = err?.status || 500
    const normalized = normalizeError(err instanceof Error ? err : new Error(String(err)))
    const message = normalized.message || statuses(status) || 'Internal Server Error'

    // Keep terminal output concise. The request logger already prints one line.
    if (status >= 500) {
        console.error(`[${req.method} ${req.originalUrl}] ${status} - ${message}`)
        if (APP_DEBUG && normalized.stack) {
            console.error(normalized.stack.join('\n'))
        }
    }

    res.status(status).json({
        status,
        success: false,
        message,
        error: err?.detail ?? null,
    })
}
