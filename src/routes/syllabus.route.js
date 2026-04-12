import { Router } from 'express'
import { authMiddleware } from '@/app/middleware/auth.middleware'
import upload from '@/app/middleware/upload.middleware'
import * as syllabusController from '../app/controllers/syllabus.controller'

const syllabusRouter = Router()

// GET /api/courses/:courseId/syllabus - Xem đề cương
syllabusRouter.get('/:courseId/syllabus', authMiddleware, syllabusController.getSyllabus)

// POST /api/courses/:courseId/syllabus - Tải lên đề cương
syllabusRouter.post('/:courseId/syllabus', authMiddleware, upload.array('files', 1), syllabusController.uploadSyllabus)

// PATCH /api/courses/:courseId/syllabus - Cập nhật đề cương
syllabusRouter.patch('/:courseId/syllabus', authMiddleware, upload.array('files', 1), syllabusController.updateSyllabus)

// DELETE /api/courses/:courseId/syllabus - Xóa đề cương
syllabusRouter.delete('/:courseId/syllabus', authMiddleware, syllabusController.deleteSyllabus)

export default syllabusRouter
