import { getToken, verifyToken } from '@/utils/helpers'
import { TOKEN_TYPE } from '@/configs'

export const authMiddleware = (req, res, next) => {

    const token = getToken(req.headers)

    if (!token) {
        return res.status(401).json({
            success: false,
            message: 'Vui lòng đăng nhập'
        })
    }

    try {
        const decoded = verifyToken(
            token,
            TOKEN_TYPE.USER_AUTHORIZATION
        )

        req.user = decoded
        next()
    } catch (err) {
        return res.status(401).json({
            success: false,
            message: 'Token không hợp lệ'
        })
    }
}
