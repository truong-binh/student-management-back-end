export function jsonify(data = null, message = 'Thao tác thành công') {
    return {
        status: 200,
        success: true,
        message,
        data,
    }
}
