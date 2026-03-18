import { Router } from 'express'
import multer from 'multer'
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
    importStudents,
    importStudentsFromExcel,
    exportStudents
} from '@/app/controllers/course-student.controller'

import { authMiddleware } from '@/app/middleware/auth.middleware'
import { asyncHandler } from '@/utils/helpers'

import assignmentRouter from './assignment.route'

// Multer configuration for Excel upload
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
    fileFilter: (req, file, cb) => {
        const allowedMimes = [
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'application/vnd.ms-excel'
        ]
        if (allowedMimes.includes(file.mimetype)) {
            cb(null, true)
        } else {
            cb(new Error('Chỉ chấp nhận file Excel (.xlsx, .xls)'))
        }
    }
})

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

// GET: Lấy danh sách sinh viên của lớp học phần (có phân trang tùy chọn)
// ?page=1&limit=10&search=B21&sortBy=userCode&sortOrder=asc
courseRouter.get('/:courseId/students', authMiddleware, asyncHandler(getCourseStudents))

// GET: Export danh sách sinh viên thành file Excel
courseRouter.get('/:courseId/export-students', authMiddleware, asyncHandler(exportStudents))

// POST: Thêm một sinh viên vào lớp học phần
courseRouter.post('/:courseId/students', authMiddleware, asyncHandler(addStudentToCourse))

// POST: Import danh sách sinh viên (JSON array)
courseRouter.post('/:courseId/import-students', authMiddleware, asyncHandler(importStudents))

// POST: Import sinh viên từ file Excel
courseRouter.post('/:courseId/import-students-excel', authMiddleware, upload.single('file'), asyncHandler(importStudentsFromExcel))

// DELETE: Xóa một sinh viên khỏi lớp học phần
courseRouter.delete('/:courseId/students/:studentId', authMiddleware, asyncHandler(removeStudentFromCourse))

export default courseRouter