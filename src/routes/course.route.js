import { Router } from 'express'
import multer from 'multer'
import {
    createCourse,
    getAllCourses,
    getCourseById,
    updateCourse,
    deleteCourse,
    updateGradeConfig // 👈 THÊM HÀM NÀY VÀO IMPORT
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
import { authorize } from '@/app/middleware/role.middleware'
import { asyncHandler } from '@/utils/helpers'

// 1. Import các Sub-Routers
import assignmentRouter from './assignment.route'
import announcementRouter from './announcement.route' // File mới tạo
import materialRouter from './material.route'         // File mới tạo
import gradeRouter from './grade.route.js'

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

// ==========================================
// ĐIỀU HƯỚNG TỚI CÁC SUB-ROUTES
// ==========================================
courseRouter.use('/:courseId/assignments', assignmentRouter)
courseRouter.use('/:courseId/announcements', announcementRouter) // Gắn sub-route thông báo
courseRouter.use('/:courseId/materials', materialRouter)         // Gắn sub-route tài liệu
courseRouter.use('/:courseId/grades', gradeRouter)               // Gắn sub-route điểm số

// ==========================================
// COURSE MANAGEMENT ROUTES
// ==========================================
courseRouter.get('/', authMiddleware, asyncHandler(getAllCourses))
courseRouter.get('/:id', authMiddleware, asyncHandler(getCourseById))

courseRouter.post('/', authMiddleware, authorize('LECTURER', 'ADMIN'), asyncHandler(createCourse))
courseRouter.put('/:id', authMiddleware, authorize('LECTURER', 'ADMIN'), asyncHandler(updateCourse))
courseRouter.delete('/:id', authMiddleware, authorize('LECTURER', 'ADMIN'), asyncHandler(deleteCourse))

// 🛡️ API Cập nhật cấu trúc điểm (Tách riêng để an toàn)
courseRouter.patch(
    '/:courseId/grade-config',
    authMiddleware,
    authorize('LECTURER'), // Giới hạn chỉ LECTURER
    asyncHandler(updateGradeConfig) // 👈 Gọi trực tiếp hàm đã import
)

// ==========================================
// STUDENT MANAGEMENT ROUTES
// ==========================================
courseRouter.get('/:courseId/students', authMiddleware, asyncHandler(getCourseStudents))
courseRouter.get('/:courseId/export-students', authMiddleware, authorize('LECTURER', 'ADMIN'), asyncHandler(exportStudents))
courseRouter.post('/:courseId/students', authMiddleware, authorize('LECTURER', 'ADMIN'), asyncHandler(addStudentToCourse))
courseRouter.post('/:courseId/import-students', authMiddleware, authorize('LECTURER', 'ADMIN'), asyncHandler(importStudents))
courseRouter.post('/:courseId/import-students-excel', authMiddleware, authorize('LECTURER', 'ADMIN'), upload.single('file'), asyncHandler(importStudentsFromExcel))
courseRouter.delete('/:courseId/students/:studentId', authMiddleware, authorize('LECTURER', 'ADMIN'), asyncHandler(removeStudentFromCourse))

export default courseRouter