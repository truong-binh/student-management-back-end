import {
    registerService,
    verifyEmailService,
    loginService,
    forgotPasswordService,
    resetPasswordService,
    changePasswordService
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

export const forgotPassword = async (req, res) => {

    const { email } = req.body

    await forgotPasswordService(email)

    return res.json({
        success: true,
        message: 'Nếu email tồn tại, link đặt lại mật khẩu đã được gửi'
    })
}

export const resetPassword = async (req, res) => {

    const { token, password } = req.body

    await resetPasswordService(token, password)

    return res.json({
        success: true,
        message: 'Đặt lại mật khẩu thành công'
    })
}

export const changePassword = async (req, res) => {

    const { oldPassword, newPassword } = req.body

    await changePasswordService(req.user.id, oldPassword, newPassword)

    return res.json({
        success: true,
        message: 'Đổi mật khẩu thành công'
    })
}