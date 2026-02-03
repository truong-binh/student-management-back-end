import path from 'path'
import short from 'short-uuid'
import dotenv from 'dotenv'
import assert from 'assert'
import _ from 'lodash'

// =====================
// HELPER
// =====================
const assertMsg = (key) =>
    `Missing ${key}. Please configure it before running the application.`

// =====================
// DIRECTORY
// =====================
export const SOURCE_DIR = path.dirname(__dirname)
export const APP_DIR = path.dirname(SOURCE_DIR)

export const PUBLIC_DIR = path.join(APP_DIR, 'public')
export const PRIVATE_DIR = path.join(APP_DIR, 'private')
export const LOG_DIR = path.join(PRIVATE_DIR, 'logs')
export const CACHE_DIR = path.join(PRIVATE_DIR, 'cache')
export const BACKUP_DIR = path.join(PRIVATE_DIR, 'backup')

// =====================
// ENV
// =====================
export const APP_ENV = {
    PRODUCTION: 'production',
    DEVELOPMENT: 'development',
}

export const NODE_ENV = Object.values(APP_ENV).includes(process.env.NODE_ENV)
    ? process.env.NODE_ENV
    : APP_ENV.DEVELOPMENT

dotenv.config({
    path: [
        path.join(APP_DIR, `.env.${NODE_ENV}`),
        path.join(APP_DIR, '.env'),
    ],
})

export const APP_DEBUG = NODE_ENV === APP_ENV.DEVELOPMENT

// =====================
// APP CONFIG
// =====================
export const APP_NAME = process.env.APP_NAME
assert(!_.isEmpty(APP_NAME), assertMsg('APP_NAME'))

export const APP_URL_API = process.env.APP_URL_API
assert(!_.isEmpty(APP_URL_API), assertMsg('APP_URL_API'))

export const APP_URL_CLIENT = process.env.APP_URL_CLIENT
assert(!_.isEmpty(APP_URL_CLIENT), assertMsg('APP_URL_CLIENT'))

// =====================
// AUTH / SECURITY
// =====================
export const SECRET_KEY = process.env.SECRET_KEY
assert(!_.isEmpty(SECRET_KEY), assertMsg('SECRET_KEY'))

export const JWT_SECRET = process.env.JWT_SECRET
assert(!_.isEmpty(JWT_SECRET), assertMsg('JWT_SECRET'))

export const LOGIN_EXPIRE_IN = process.env.LOGIN_EXPIRE_IN || '7d'

export const REQUESTS_LIMIT_PER_MINUTE =
  parseInt(process.env.REQUESTS_LIMIT_PER_MINUTE, 10) || 100

export const TOKEN_TYPE = {
    USER_AUTHORIZATION: 'USER_AUTHORIZATION',
    ADMIN_AUTHORIZATION: 'ADMIN_AUTHORIZATION',
}

// =====================
// DATABASE (MongoDB Atlas)
// =====================
export const MONGODB_URI = process.env.MONGODB_URI
assert(!_.isEmpty(MONGODB_URI), assertMsg('MONGODB_URI'))

// =====================
// MAIL CONFIG (ENABLE / DISABLE)
// =====================
export const MAIL_ENABLED = process.env.MAIL_ENABLED === 'true'

export const MAIL_HOST = process.env.MAIL_HOST || null
export const MAIL_PORT = process.env.MAIL_PORT || null
export const MAIL_SECURE = process.env.MAIL_SECURE === 'true'
export const MAIL_USERNAME = process.env.MAIL_USERNAME || null
export const MAIL_PASSWORD = process.env.MAIL_PASSWORD || null
export const MAIL_FROM_ADDRESS =
  process.env.MAIL_FROM_ADDRESS || MAIL_USERNAME
export const MAIL_FROM_NAME =
  process.env.MAIL_FROM_NAME || APP_NAME
export const PORT =
    Number(process.env.PORT) || 5000

if (MAIL_ENABLED) {
    assert(MAIL_HOST, assertMsg('MAIL_HOST'))
    assert(MAIL_PORT, assertMsg('MAIL_PORT'))
    assert(MAIL_USERNAME, assertMsg('MAIL_USERNAME'))
    assert(MAIL_PASSWORD, assertMsg('MAIL_PASSWORD'))
}

// =====================
// URL HELPER
// =====================
export const LINK_STATIC_URL = `${APP_URL_API}/static/`
export const LINK_RESET_PASSWORD_URL = `${APP_URL_CLIENT}/reset-password`
export const LINK_VERIFY_EMAIL_URL = `${APP_URL_CLIENT}/verify-email`

// =====================
// OTHER
// =====================
export const MAX_STRING_SIZE = 255
export const UUID_TRANSLATOR = short()

export const STATUS_DEFAULT_MESSAGE = {
    401: 'Vui lòng đăng nhập để tiếp tục.',
    403: 'Xin lỗi, bạn không được phép truy cập.',
    404: 'Đường dẫn không tồn tại.',
    429: 'Có quá nhiều yêu cầu. Vui lòng thử lại sau.',
    500: 'Đã xảy ra lỗi. Vui lòng thử lại sau.',
}

// =====================
// REGEX VALIDATION
// =====================
export const VALIDATE_PHONE_REGEX = /^(0[235789])[0-9]{8}$/
export const VALIDATE_EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
export const VALIDATE_PASSWORD_REGEX =
  /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[\W_])/
export const VALIDATE_FULL_NAME_REGEX = /^[a-zA-ZÀ-ỹ ]+$/
