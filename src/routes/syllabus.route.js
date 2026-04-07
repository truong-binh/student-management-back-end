import { Router } from 'express'
import { authMiddleware } from '@/app/middleware/auth.middleware'
import upload from '@/app/middleware/upload.middleware'
import * as syllabusController from '../app/controllers/syllabus.controller'

const syllabusRouter = Router()

// GET /api/courses/:courseId/syllabus
syllabusRouter.get('/:courseId/syllabus', authMiddleware, syllabusController.getSyllabus)

// POST /api/courses/:courseId/syllabus (upload)
syllabusRouter.post('/:courseId/syllabus', authMiddleware, upload.array('files', 1), syllabusController.uploadSyllabus)

// PATCH /api/courses/:courseId/syllabus (update)
syllabusRouter.patch('/:courseId/syllabus', authMiddleware, upload.array('files', 1), syllabusController.updateSyllabus)

// DELETE /api/courses/:courseId/syllabus
syllabusRouter.delete('/:courseId/syllabus', authMiddleware, syllabusController.deleteSyllabus)

export default syllabusRouter
