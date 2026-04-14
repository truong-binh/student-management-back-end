import bcrypt from 'bcrypt'
import crypto from 'crypto'
import User from '@/models/user'
import { sendEmail } from './email.service'
import {
    MAIL_ENABLED,
    LINK_VERIFY_EMAIL_URL,
    LINK_FORGOT_PASSWORD_URL,
    JWT_SECRET,
    LOGIN_EXPIRE_IN,
    TOKEN_TYPE,
} from '@/configs'
import { abort, generateToken } from '@/utils/helpers'

// ─────────────────────────────────────────────
// Helper: parse email PTIT → { year, number }
// Email format: ten.b{year}{dept}{number}@stu.ptit.edu.vn
// Ví dụ: binhta.b23cc029@stu.ptit.edu.vn → year='23', number='029'
// ─────────────────────────────────────────────
function parseEmailPTIT(email) {
    // Lấy phần local trước @
    const local = email.split('@')[0] // 'binhta.b23cc029'
    const parts = local.split('.')    // ['binhta', 'b23cc029']

    // Phần cuối chứa khóa + khoa + số
    const codePart = parts[parts.length - 1] // 'b23cc029'

    // Regex: b{2 chữ số năm}{chữ cái khoa}{3 chữ số}
    // b23cc029 → year=23, number=029
    const match = codePart.match(/^b(\d{2})[a-z]+(\d{3})$/i)
    if (!match) return null

    return {
        year: match[1],   // '23'
        number: match[2], // '029'
    }
}

// Helper: parse userCode PTIT → { year, number }
// UserCode format: B{year}D{dept}{number}
// Ví dụ: B23DCCC029 → year='23', number='029'
function parseUserCode(userCode) {
    // B23DCCC029 → B + 23 + D + CCC + 029
    const normalized = userCode.trim().toUpperCase()
    const match = normalized.match(/^B(\d{2})[A-Z]{4}(\d{3})$/)
    if (!match) return null

    return {
        year: match[1],   // '23'
        number: match[2], // '029'
    }
}

/**
 * ===============================
 * REGISTER
 * ===============================
 */
export const registerService = async (data) => {
    const { userCode: rawUserCode, userCodeYear, email, password, fullName, className, birthDate } = data

    // 1. Kiểm tra trường bắt buộc
    if (!rawUserCode || !userCodeYear || !email || !password || !fullName) {
        abort(400, 'Thiếu thông tin đăng ký')
    }

    // Normalize mã sinh viên sớm — tất cả logic phía dưới dùng biến này
    const userCode = rawUserCode.trim().toUpperCase()

    // 2. Validate mật khẩu tối thiểu 6 ký tự
    if (password.length < 6) {
        abort(400, 'Mật khẩu phải có ít nhất 6 ký tự')
    }

    // 3. Validate email đúng đuôi PTIT
    if (!email.endsWith('@stu.ptit.edu.vn')) {
        abort(400, 'Email phải có đuôi @stu.ptit.edu.vn')
    }

    // 4. Validate email khớp với mã sinh viên
    const emailParsed = parseEmailPTIT(email)
    const userCodeParsed = parseUserCode(userCode)

    if (!emailParsed) {
        abort(400, 'Định dạng email không hợp lệ. Nhập đúng mail PTIT của bạn')
    }

    if (!userCodeParsed) {
        abort(400, 'Định dạng mã sinh viên không hợp lệ. Ví dụ: B23DCCC001')
    }

    if (String(userCodeParsed.year) !== String(userCodeYear).slice(-2)) {
        abort(400, 'userCodeYear không khớp với mã sinh viên')
    }

    // Khóa (năm) và số thứ tự phải khớp giữa email và mã sinh viên
    if (emailParsed.year !== userCodeParsed.year) {
        abort(400, `Khóa trong email (B${emailParsed.year}) không khớp với mã sinh viên (B${userCodeParsed.year})`)
    }

    if (emailParsed.number !== userCodeParsed.number) {
        abort(400, `Số thứ tự trong email (${emailParsed.number}) không khớp với mã sinh viên (${userCodeParsed.number})`)
    }

    // 5. Kiểm tra trùng lặp
    const existingEmail = await User.findOne({ email })
    if (existingEmail) {
        if (!existingEmail.emailVerified) {
            await User.deleteOne({ _id: existingEmail._id })
        } else {
            abort(409, 'Email đã tồn tại')
        }
    }

    const existingUserCode = await User.findOne({ userCode })
    if (existingUserCode) {
        if (!existingUserCode.emailVerified) {
            await User.deleteOne({ _id: existingUserCode._id })
        } else {
            abort(409, 'Mã sinh viên đã tồn tại')
        }
    }

    // 6. Tạo tài khoản
    const hashedPassword = await bcrypt.hash(password, 10)
    const verificationToken = crypto.randomBytes(32).toString('hex')

    await User.create({
        userCode,         // đã normalize
        userCodeYear,
        email,
        password: hashedPassword,
        fullName,
        className,
        birthDate,
        role: 'STUDENT',
        status: 'INACTIVE',
        emailVerified: false,
        verificationToken,
        verificationTokenExpires: Date.now() + 24 * 60 * 60 * 1000,
    })

    const verifyLink = `${LINK_VERIFY_EMAIL_URL}?token=${verificationToken}`

    if (MAIL_ENABLED) {
        try {
            await sendEmail({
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

            console.log('Mail sent successfully to:', email)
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
        verificationTokenExpires: { $gt: Date.now() },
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
export const loginService = async ({ email, password }) => {
    const user = await User.findOne({ email })

    if (!user) {
        throw new Error('Email hoặc mật khẩu không đúng')
    }

    if (!user.emailVerified) {
        throw new Error('Tài khoản chưa xác thực email')
    }

    if (user.status !== 'ACTIVE') {
        throw new Error('Tài khoản đã bị vô hiệu hóa')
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

/**
 * ===============================
 * FORGOT PASSWORD
 * ===============================
 */
export const forgotPasswordService = async (email) => {
    if (!email) {
        throw new Error('Email không hợp lệ')
    }

    const user = await User.findOne({ email })

    // Không tiết lộ email có tồn tại hay không
    if (!user) {
        return true
    }

    const resetToken = crypto.randomBytes(32).toString('hex')

    user.resetPasswordToken = resetToken
    user.resetPasswordExpires = Date.now() + 60 * 60 * 1000 // 1 giờ
    await user.save()

    const resetLink = `${LINK_FORGOT_PASSWORD_URL}?token=${resetToken}`

    if (MAIL_ENABLED) {
        await sendEmail({
            to: email,
            subject: 'Yêu cầu đặt lại mật khẩu - Student Management',
            html: `
        <div style="font-family: Arial, sans-serif; background-color:#f4f6f8; padding:40px 0;">
            <div style="max-width:600px; margin:0 auto; background:#ffffff; padding:30px; border-radius:8px; box-shadow:0 4px 12px rgba(0,0,0,0.05);">
                
                <h2 style="color:#2c3e50; margin-bottom:20px;">
                    🔐 Yêu cầu đặt lại mật khẩu
                </h2>

                <p style="font-size:15px; color:#555;">
                    Xin chào <strong>${user.fullName}</strong>,
                </p>

                <p style="font-size:15px; color:#555;">
                    Chúng tôi đã nhận được yêu cầu đặt lại mật khẩu cho tài khoản của bạn.
                    Vui lòng nhấn nút bên dưới để tiếp tục.
                </p>

                <div style="text-align:center; margin:30px 0;">
                    <a href="${resetLink}"
                        style="
                            background-color:#2563eb;
                            color:#ffffff;
                            padding:12px 24px;
                            text-decoration:none;
                            border-radius:6px;
                            font-size:16px;
                            display:inline-block;
                        ">
                        Đặt lại mật khẩu
                    </a>
                </div>

                <p style="font-size:14px; color:#777;">
                    Link này sẽ hết hạn sau <strong>1 giờ</strong>.
                </p>

                <hr style="margin:30px 0; border:none; border-top:1px solid #eee;" />

                <p style="font-size:13px; color:#999;">
                    Nếu bạn không yêu cầu đặt lại mật khẩu, vui lòng bỏ qua email này.
                    Tài khoản của bạn vẫn an toàn.
                </p>

                <p style="font-size:13px; color:#999; margin-top:20px;">
                    Trân trọng,<br/>
                    <strong>Student Management</strong>
                </p>

            </div>
        </div>
        `
        })
    }

    return true
}

/**
 * ===============================
 * RESET PASSWORD
 * ===============================
 */
export const resetPasswordService = async (token, newPassword) => {
    if (!token || !newPassword) {
        throw new Error('Token hoặc mật khẩu không hợp lệ')
    }

    // Validate mật khẩu mới tối thiểu 6 ký tự
    if (newPassword.length < 6) {
        throw new Error('Mật khẩu phải có ít nhất 6 ký tự')
    }

    const user = await User.findOne({
        resetPasswordToken: token,
        resetPasswordExpires: { $gt: Date.now() },
    })

    if (!user) {
        throw new Error('Token không hợp lệ hoặc đã hết hạn')
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10)

    user.password = hashedPassword
    user.resetPasswordToken = null
    user.resetPasswordExpires = null

    await user.save()

    return true
}

/**
 * ===============================
 * CHANGE PASSWORD
 * ===============================
 */
export const changePasswordService = async (userId, oldPassword, newPassword) => {
    if (!oldPassword || !newPassword) {
        throw new Error('Thiếu mật khẩu')
    }

    // Validate mật khẩu mới tối thiểu 6 ký tự
    if (newPassword.length < 6) {
        throw new Error('Mật khẩu mới phải có ít nhất 6 ký tự')
    }

    const user = await User.findById(userId)

    if (!user) {
        throw new Error('Người dùng không tồn tại')
    }

    const isMatch = await bcrypt.compare(oldPassword, user.password)

    if (!isMatch) {
        throw new Error('Mật khẩu cũ không đúng')
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10)

    user.password = hashedPassword
    await user.save()

    return true
}