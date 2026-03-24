// src/providers/sendgrid.provider.js
const { BrevoClient } = require('@getbrevo/brevo')

const client = new BrevoClient({
    apiKey: process.env.BREVO_API_KEY,
})

export const sendWithSendGrid = async ({ to, subject, html }) => {
    await client.transactionalEmails.sendTransacEmail({
        subject,
        htmlContent: html,
        sender: { email: process.env.MAIL_FROM_ADDRESS },
        to: [{ email: to }],
    })
}