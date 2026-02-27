import {
    registerService,
    verifyEmailService,
    loginService
} from '../services/auth.service'

export const register = async (req, res) => {

    await registerService(req.body)

    return res.status(200).json({
        message: 'Đăng ký thành công, vui lòng kiểm tra email'
    })
}

export const verifyEmail = async (req, res) => {

    const { token } = req.query

    await verifyEmailService(token)

    return res.json({
        success: true,
        message: 'Xác thực email thành công'
    })
}

export const login = async (req, res) => {

    const result = await loginService(req.body)

    return res.json({
        success: true,
        message: 'Đăng nhập thành công',
        data: result
    })
}
