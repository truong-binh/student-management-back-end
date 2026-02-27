import { Router } from 'express'
import {
    register,
    verifyEmail,
    login
} from '@/app/controllers/auth.controller'
import { asyncHandler } from '@/utils/helpers'

const authRouter = Router()

authRouter.post('/register', asyncHandler(register))
authRouter.get('/verify-email', asyncHandler(verifyEmail))
authRouter.post('/login', asyncHandler(login))

export default authRouter
