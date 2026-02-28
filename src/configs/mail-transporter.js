import nodemailer from 'nodemailer'
import { MAIL_HOST, MAIL_PORT, MAIL_SECURE, MAIL_USERNAME, MAIL_PASSWORD } from '@/configs'

const mailTransporter = nodemailer.createTransport({
    host: MAIL_HOST,
    port: Number(MAIL_PORT),
    secure: MAIL_SECURE,
    auth: {
        user: MAIL_USERNAME,
        pass: MAIL_PASSWORD
    },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
})

export default mailTransporter
