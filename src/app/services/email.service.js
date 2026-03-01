import { sendWithSendGrid } from '@/providers/sendgrid.provider'
import { MAIL_FROM_ADDRESS } from '@/configs'

export const sendEmail = async ({ to, subject, html }) => {
    await sendWithSendGrid({
        to,
        subject,
        html,
        from: `Student Management System <${MAIL_FROM_ADDRESS}>`,
    })
}
