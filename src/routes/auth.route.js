import { Router } from 'express'
import {
    register,
    verifyEmail,
    login,
    forgotPassword,
    resetPassword,
    changePassword
} from '@/app/controllers/auth.controller'

import { authMiddleware } from '@/app/middleware/auth.middleware'

import { asyncHandler } from '@/utils/helpers'

const authRouter = Router()

authRouter.post('/register', asyncHandler(register))
authRouter.get('/verify-email', asyncHandler(verifyEmail))
authRouter.post('/login', asyncHandler(login))
authRouter.post('/forgot-password', asyncHandler(forgotPassword))
authRouter.post('/reset-password', asyncHandler(resetPassword))
authRouter.post(
    '/change-password',
    authMiddleware,
    asyncHandler(changePassword)
)

export default authRouter
