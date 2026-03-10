import { Router } from 'express'
import {
    getList,
    getById,
    // create,
    update,
    updateRole,
    updateStatus,
} from '@/app/controllers/user.controller'

import { authMiddleware } from '@/app/middleware/auth.middleware'
import { authorize } from '@/app/middleware/role.middleware'
import { asyncHandler } from '@/utils/helpers'

const router = Router()

router.get('/admin', authMiddleware, authorize('LECTURER'), asyncHandler(getList))
router.get('/:id', authMiddleware, asyncHandler(getById))
// router.post('/', authMiddleware, authorize('LECTURER'), asyncHandler(create))
router.put('/:id', authMiddleware, authorize('LECTURER'), asyncHandler(update))
router.patch('/admin/:id/status', authMiddleware, authorize('LECTURER'), asyncHandler(updateStatus))
router.patch('/admin/:id/role', authMiddleware, authorize('LECTURER'), asyncHandler(updateRole))
export default router
