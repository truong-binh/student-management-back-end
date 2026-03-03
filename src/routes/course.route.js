import { Router } from 'express'
import {
    createCourse,
    getAllCourses,
    getCourseById,
    updateCourse,
    deleteCourse,

} from '@/app/controllers/course.controller'

import { authMiddleware } from '@/app/middleware/auth.middleware'
import { authorize } from '@/app/middleware/role.middleware'

import { asyncHandler } from '@/utils/helpers'

const courseRouter = Router()

// Lấy danh sách khóa học & Xem chi tiết (Ai đã đăng nhập cũng xem được)
courseRouter.get(
    '/', 
    authMiddleware, 
    asyncHandler(getAllCourses)
)

courseRouter.get(
    '/:id', 
    authMiddleware, 
    asyncHandler(getCourseById)
)

// Tạo, Cập nhật, Xóa khóa học (Chỉ LECTURER mới có quyền)
courseRouter.post(
    '/',
    authMiddleware,
    authorize('LECTURER'),
    asyncHandler(createCourse)
)

courseRouter.put(
    '/:id',
    authMiddleware,
    authorize('LECTURER'),
    asyncHandler(updateCourse)
)

courseRouter.delete(
    '/:id',
    authMiddleware,
    authorize('LECTURER'),
    asyncHandler(deleteCourse)
)

export default courseRouter