import nodemailer from 'nodemailer'
import { MAIL_USERNAME, MAIL_PASSWORD } from '@/configs'

const mailTransporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: MAIL_USERNAME,
        pass: MAIL_PASSWORD
    }
})

export default mailTransporter