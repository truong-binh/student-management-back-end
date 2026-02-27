import statuses from 'statuses'

function isPlainObject(v) {
    return v !== null && typeof v === 'object' && !Array.isArray(v)
}

function looksStandard(body) {
    return (
        isPlainObject(body) &&
        typeof body.status === 'number' &&
        typeof body.success === 'boolean' &&
        typeof body.message === 'string' &&
        ('data' in body || 'error' in body)
    )
}

/**
 * Normalize every `res.json(...)` response to the API contract:
 * - Success: { status, success: true, message, data }
 * - Error:   { status, success: false, message, error }
 */
export default function standardResponseHandler(req, res, next) {
    const rawJson = res.json.bind(res)

    res.json = (body) => {
        const status = res.statusCode || 200

        // Already normalized → passthrough
        if (looksStandard(body)) {
            return rawJson(body)
        }

        const successFromStatus = status < 400

        // Try to preserve existing shape: { success, message, data, error }
        const success =
            isPlainObject(body) && typeof body.success === 'boolean' ? body.success : successFromStatus

        let message = isPlainObject(body) && typeof body.message === 'string' ? body.message : null

        const data = isPlainObject(body) && 'data' in body ? body.data : success ? body : null

        const error =
            isPlainObject(body) && 'error' in body
                ? body.error
                : success
                    ? null
                    : isPlainObject(body)
                        ? body
                        : null

        if (!message) {
            message = success ? 'Thao tác thành công' : statuses(status) || 'Error'
        }

        const normalized = {
            status,
            success,
            message,
            ...(success ? {data: data ?? null} : {error: error ?? null}),
        }

        return rawJson(normalized)
    }

    next()
}
