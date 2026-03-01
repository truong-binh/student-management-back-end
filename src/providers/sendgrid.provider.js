import sgMail from '@sendgrid/mail'
import { SENDGRID_API_KEY } from '@/configs'

sgMail.setApiKey(SENDGRID_API_KEY)

export const sendWithSendGrid = async ({ to, subject, html, from }) => {
    await sgMail.send({
        to,
        from,
        subject,
        html,
    })
}