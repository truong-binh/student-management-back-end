import { Router } from 'express'
import { authMiddleware } from '@/app/middleware/auth.middleware'
import { asyncHandler } from '@/utils/helpers'

// 1. THÊM DÒNG NÀY: Import middleware upload đã cấu hình sẵn Cloudinary
import upload from '@/app/middleware/upload.middleware' 

import {
    getAssignmentsByCourse,
    createAssignment,
    getAssignmentById,
    updateAssignment,
    deleteAssignment
} from '@/app/controllers/assignment.controller'

const assignmentRouter = Router({ mergeParams: true })

// Lấy danh sách
assignmentRouter.get('/', authMiddleware, asyncHandler(getAssignmentsByCourse))

// Chèn upload.single('file') vào trước createAssignment
assignmentRouter.post('/', authMiddleware, upload.single('file'), asyncHandler(createAssignment))

// Chèn upload.single('file') vào trước updateAssignment (để sửa file đính kèm)
assignmentRouter.put('/:id', authMiddleware, upload.single('file'), asyncHandler(updateAssignment))

// Xem chi tiết và Xóa giữ nguyên
assignmentRouter.get('/:id', authMiddleware, asyncHandler(getAssignmentById))
assignmentRouter.delete('/:id', authMiddleware, asyncHandler(deleteAssignment))

export default assignmentRouter