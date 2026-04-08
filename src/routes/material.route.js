import { Router } from 'express'
import materialController from '@/app/controllers/material.controller'
import { authMiddleware } from '@/app/middleware/auth.middleware'
import { authorize } from '@/app/middleware/role.middleware'
import cloudUpload from '@/app/middleware/upload.middleware'
import { asyncHandler } from '@/utils/helpers'

// BẮT BUỘC: mergeParams: true
const materialRouter = Router({ mergeParams: true })

// GET: Ai cũng xem được
materialRouter.get('/', authMiddleware, asyncHandler(materialController.getMaterials))

// POST: Tải tài liệu lên (Chỉ LECTURER hoặc ADMIN)
materialRouter.post(
    '/', 
    authMiddleware, 
    authorize('LECTURER', 'ADMIN'), 
    cloudUpload.array('attachments', 10), 
    asyncHandler(materialController.uploadMaterials)
)

// PATCH: Cập nhật tiêu đề
materialRouter.patch(
    '/:materialId', 
    authMiddleware, 
    authorize('LECTURER', 'ADMIN'), 
    asyncHandler(materialController.updateMaterial)
)

// DELETE: Xóa tài liệu
materialRouter.delete(
    '/:materialId', 
    authMiddleware, 
    authorize('LECTURER', 'ADMIN'), 
    asyncHandler(materialController.deleteMaterial)
)

export default materialRouter