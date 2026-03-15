import { Router } from 'express'
import {
    createCourse,
    getAllCourses,
    getCourseById,
    updateCourse,
    deleteCourse
} from '@/app/controllers/course.controller'

import {
    addStudentToCourse,
    removeStudentFromCourse,
    getCourseStudents,
    importStudents
} from '@/app/controllers/course-student.controller'

import { authMiddleware } from '@/app/middleware/auth.middleware'
import { asyncHandler } from '@/utils/helpers'

import assignmentRouter from './assignment.route'

const courseRouter = Router()

courseRouter.use('/:courseId/assignments', assignmentRouter)

// ==========================================
// COURSE MANAGEMENT ROUTES
// ==========================================

// Tất cả đều phải đi qua authMiddleware để đảm bảo đã đăng nhập
courseRouter.get('/', authMiddleware, asyncHandler(getAllCourses))
courseRouter.get('/:id', authMiddleware, asyncHandler(getCourseById))

courseRouter.post('/', authMiddleware, asyncHandler(createCourse))
courseRouter.put('/:id', authMiddleware, asyncHandler(updateCourse))
courseRouter.delete('/:id', authMiddleware, asyncHandler(deleteCourse))

// ==========================================
// STUDENT MANAGEMENT ROUTES
// ==========================================

// GET: Lấy danh sách sinh viên của lớp học phần
courseRouter.get('/:courseId/students', authMiddleware, asyncHandler(getCourseStudents))

// POST: Thêm một sinh viên vào lớp học phần
courseRouter.post('/:courseId/students', authMiddleware, asyncHandler(addStudentToCourse))

// POST: Import danh sách sinh viên vào lớp học phần
courseRouter.post('/:courseId/import-students', authMiddleware, asyncHandler(importStudents))

// DELETE: Xóa một sinh viên khỏi lớp học phần
courseRouter.delete('/:courseId/students/:studentId', authMiddleware, asyncHandler(removeStudentFromCourse))

export default courseRouter