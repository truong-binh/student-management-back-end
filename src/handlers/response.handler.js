export function jsonify(data = null, message = 'OK') {
    return {
        success: true,
        message,
        data,
    }
}
