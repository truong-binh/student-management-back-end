import { Router } from 'express'
import multer from 'multer'
import { authMiddleware } from '@/app/middleware/auth.middleware'
import { authorize } from '@/app/middleware/role.middleware'
import { asyncHandler } from '@/utils/helpers'

import {
    importAttendance,
    getAttendanceByCourse,
    getMyAttendance
} from '@/app/controllers/attendance.controller'

// Multer memoryStorage — giữ file trong RAM, không lưu disk/Cloudinary
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
    fileFilter: (req, file, cb) => {
        const allowed = [
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'application/vnd.ms-excel',
        ]
        if (allowed.includes(file.mimetype)) {
            cb(null, true)
        } else {
            cb(new Error('Chỉ chấp nhận file Excel (.xlsx, .xls)'))
        }
    }
})

const attendanceRoute = Router()

/**
 * POST /api/attendance/:courseId/import
 * GV import điểm danh từ file Excel
 */
attendanceRoute.post(
    '/:courseId/import',
    authMiddleware,
    authorize('LECTURER'),
    upload.single('file'),
    asyncHandler(importAttendance)
)

/**
 * GET /api/attendance/:courseId?week=N
 * GV (chủ lớp) hoặc SV (thuộc lớp) xem điểm danh
 * - GV: xem toàn bộ lớp, filter theo ?week=N nếu muốn
 * - SV: xem tất cả (service tự lọc theo role)
 */
attendanceRoute.get(
    '/:courseId',
    authMiddleware,
    asyncHandler(getAttendanceByCourse)
)

/**
 * GET /api/attendance/:courseId/me
 * SV xem lịch sử điểm danh cá nhân trong lớp
 */
attendanceRoute.get(
    '/:courseId/me',
    authMiddleware,
    authorize('STUDENT'),
    asyncHandler(getMyAttendance)
)

export default attendanceRoute