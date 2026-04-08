import { Router } from 'express'
import announcementController from '@/app/controllers/announcement.controller'
import { authMiddleware } from '@/app/middleware/auth.middleware'
import { authorize } from '@/app/middleware/role.middleware'
import { asyncHandler } from '@/utils/helpers'

// BẮT BUỘC: mergeParams: true để nhận được params :courseId từ course.route truyền sang
const announcementRouter = Router({ mergeParams: true })

// GET: Ai cũng xem được (chỉ cần đăng nhập)
// Route thực tế sẽ là: GET /api/courses/:courseId/announcements/
announcementRouter.get('/', authMiddleware, asyncHandler(announcementController.getAnnouncements))

// POST: Chỉ LECTURER hoặc ADMIN mới được thao tác
announcementRouter.post(
    '/', 
    authMiddleware, 
    authorize('LECTURER', 'ADMIN'), 
    asyncHandler(announcementController.createAnnouncement)
)

// DELETE: Xóa thông báo
// Route thực tế sẽ là: DELETE /api/courses/:courseId/announcements/:annoId
announcementRouter.delete(
    '/:annoId', 
    authMiddleware, 
    authorize('LECTURER', 'ADMIN'), 
    asyncHandler(announcementController.deleteAnnouncement)
)

export default announcementRouter