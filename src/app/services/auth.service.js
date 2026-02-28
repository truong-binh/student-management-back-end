import bcrypt from 'bcrypt'
import crypto from 'crypto'
import User from '@/models/user'
import mailTransporter from '@/configs/mail-transporter'
import {
    MAIL_ENABLED,
    MAIL_FROM_ADDRESS,
    LINK_VERIFY_EMAIL_URL,
    JWT_SECRET,
    LOGIN_EXPIRE_IN,
    TOKEN_TYPE,
} from '@/configs'
import {abort, generateToken} from '@/utils/helpers'

/**
 * ===============================
 * REGISTER
 * ===============================
 */
export const registerService = async (data) => {
    const {userCode, userCodeYear, email, password, fullName} = data

    if (!userCode || !userCodeYear || !email || !password || !fullName) {
        abort(400, 'Thiếu thông tin đăng ký')
    }

    if (!email.endsWith('@stu.ptit.edu.vn')) {
        abort(400, 'Email phải có đuôi @stu.ptit.edu.vn')
    }

    const existingEmail = await User.findOne({email})
    if (existingEmail) {
        abort(409, 'Email đã tồn tại')
    }

    const existingUserCode = await User.findOne({userCode})
    if (existingUserCode) {
        abort(409, 'Mã sinh viên đã tồn tại')
    }

    const hashedPassword = await bcrypt.hash(password, 10)
    const verificationToken = crypto.randomBytes(32).toString('hex')

    await User.create({
        userCode,
        userCodeYear,
        email,
        password: hashedPassword,
        fullName,
        role: 'STUDENT',
        status: 'INACTIVE',
        emailVerified: false,
        verificationToken,
        verificationTokenExpires: Date.now() + 24 * 60 * 60 * 1000,
    })

    const verifyLink = `${LINK_VERIFY_EMAIL_URL}?token=${verificationToken}`

    if (MAIL_ENABLED) {
        try{
            console.log('Sending mail to:', email)
            await mailTransporter
                .sendMail({
                    from: `"Student Management System" <${MAIL_FROM_ADDRESS}>`,
                    to: email,
                    subject: 'Xác thực tài khoản - Student Management System',
                    html: `
                    <!DOCTYPE html>
                    <html>
                    <head>
                    <meta charset="UTF-8" />
                    </head>
                    <body style="margin:0;padding:0;background-color:#f4f6f9;font-family:Arial,Helvetica,sans-serif;">
                    <table width="100%" cellpadding="0" cellspacing="0" style="padding:40px 0;">
                    <tr>
                    <td align="center">
                    <table width="600" cellpadding="0" cellspacing="0"
                    style="background:#ffffff;border-radius:10px;padding:40px;box-shadow:0 4px 12px rgba(0,0,0,0.08);">
    
                    <tr>
                    <td align="center">
                    <h2 style="margin:0;color:#1a237e;">STUDENT MANAGEMENT SYSTEM</h2>
                    <p style="color:#666;margin-top:8px;">Hệ thống quản lý sinh viên</p>
                    </td>
                    </tr>
    
                    <tr>
                    <td style="padding-top:30px;color:#333;font-size:16px;line-height:1.6;">
                    <p>Xin chào <strong>${fullName}</strong>,</p>
                    <p>Cảm ơn bạn đã đăng ký tài khoản.</p>
                    <p>Vui lòng nhấn nút bên dưới để xác thực email và kích hoạt tài khoản của bạn.</p>
                    </td>
                    </tr>
    
                    <tr>
                    <td align="center" style="padding:30px 0;">
                    <a href="${verifyLink}"
                    style="background:#1a237e;color:#ffffff;text-decoration:none;
                    padding:14px 28px;border-radius:6px;font-weight:bold;
                    display:inline-block;font-size:15px;">
                    XÁC THỰC TÀI KHOẢN
                    </a>
                    </td>
                    </tr>
    
                    <tr>
                    <td style="color:#666;font-size:14px;line-height:1.6;">
                    <p>Liên kết này sẽ hết hạn sau <strong>24 giờ</strong>.</p>
                    <p>Nếu bạn không thực hiện đăng ký, vui lòng bỏ qua email này.</p>
                    </td>
                    </tr>
    
                    <tr>
                    <td style="padding-top:20px;border-top:1px solid #eee;color:#999;font-size:13px;">
                    <p>Nếu nút trên không hoạt động, hãy sao chép link sau vào trình duyệt:</p>
                    <p style="word-break:break-all;color:#1a237e;">${verifyLink}</p>
                    </td>
                    </tr>
    
                    <tr>
                    <td align="center" style="padding-top:30px;color:#aaa;font-size:12px;">
                    © ${new Date().getFullYear()} Student Management System. All rights reserved.
                    </td>
                    </tr>
    
                    </table>
                    </td>
                    </tr>
                    </table>
                    </body>
                    </html>
                    `,
                })
            
            console.log('Mail sent successfully')
        } catch (err) {
            console.error('Mail error:', err.message)
        }
    }
    return true
}
/**
 * ===============================
 * VERIFY EMAIL
 * ===============================
 */
export const verifyEmailService = async (token) => {
    if (!token) {
        throw new Error('Token không hợp lệ')
    }

    const user = await User.findOne({
        verificationToken: token,
        verificationTokenExpires: {$gt: Date.now()},
    })

    if (!user) {
        throw new Error('Token hết hạn hoặc không tồn tại')
    }

    user.status = 'ACTIVE'
    user.emailVerified = true
    user.verificationToken = null
    user.verificationTokenExpires = null

    await user.save()

    return true
}

/**
 * ===============================
 * LOGIN
 * ===============================
 */
export const loginService = async ({email, password}) => {
    const user = await User.findOne({email})

    if (!user) {
        throw new Error('Email hoặc mật khẩu không đúng')
    }

    if (!user.emailVerified) {
        throw new Error('Tài khoản chưa xác thực email')
    }

    const isMatch = await bcrypt.compare(password, user.password)

    if (!isMatch) {
        throw new Error('Email hoặc mật khẩu không đúng')
    }

    const token = generateToken(
        {
            id: user._id,
            email: user.email,
            role: user.role,
        },
        TOKEN_TYPE.USER_AUTHORIZATION,
        LOGIN_EXPIRE_IN,
        JWT_SECRET
    )

    return {
        token,
        user: {
            id: user._id,
            email: user.email,
            fullName: user.fullName,
            role: user.role,
        },
    }
}
