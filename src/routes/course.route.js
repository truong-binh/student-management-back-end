import { Router } from 'express'
import {
    createCourse,
    getAllCourses,
    getCourseById,
    updateCourse,
    deleteCourse
} from '@/app/controllers/course.controller'

import { authMiddleware } from '@/app/middleware/auth.middleware'
import { asyncHandler } from '@/utils/helpers'

import assignmentRouter from './assignment.route'

const courseRouter = Router()

courseRouter.use('/:courseId/assignments', assignmentRouter)

// Tất cả đều phải đi qua authMiddleware để đảm bảo đã đăng nhập
courseRouter.get('/', authMiddleware, asyncHandler(getAllCourses))
courseRouter.get('/:id', authMiddleware, asyncHandler(getCourseById))

courseRouter.post('/', authMiddleware, asyncHandler(createCourse))
courseRouter.put('/:id', authMiddleware, asyncHandler(updateCourse))
courseRouter.delete('/:id', authMiddleware, asyncHandler(deleteCourse))

export default courseRouter