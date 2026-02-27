export const authorize = (...roles) => {
    return (req, res, next) => {

        if (!req.user) {
            return res.status(401).jsonify(
                null,
                'Chưa đăng nhập'
            )
        }

        // Nếu không truyền role => cho phép tất cả đã login
        if (!roles.length) {
            return next()
        }

        const userRole = req.user.role?.toUpperCase()

        if (!roles.map(r => r.toUpperCase()).includes(userRole)) {
            return res.status(403).jsonify(
                null,
                'Bạn không có quyền truy cập'
            )
        }

        next()
    }
}
