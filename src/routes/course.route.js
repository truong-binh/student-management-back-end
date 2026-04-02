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

import * as announcementController from '@/app/controllers/announcement.controller'
import * as materialController from '@/app/controllers/material.controller'

import { authMiddleware } from '@/app/middleware/auth.middleware'

import { authorize } from '@/app/middleware/role.middleware'
import cloudUpload from '@/app/middleware/upload.middleware'
import { asyncHandler } from '@/utils/helpers'

import assignmentRouter from './assignment.route'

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




courseRouter.get('/', authMiddleware, asyncHandler(getAllCourses))
courseRouter.get('/:id', authMiddleware, asyncHandler(getCourseById))

courseRouter.post('/', authMiddleware, authorize('LECTURER', 'ADMIN'), asyncHandler(createCourse))
courseRouter.put('/:id', authMiddleware, authorize('LECTURER', 'ADMIN'), asyncHandler(updateCourse))
courseRouter.delete('/:id', authMiddleware, authorize('LECTURER', 'ADMIN'), asyncHandler(deleteCourse))




courseRouter.get('/:courseId/students', authMiddleware, asyncHandler(getCourseStudents))
courseRouter.get('/:courseId/export-students', authMiddleware, authorize('LECTURER', 'ADMIN'), asyncHandler(exportStudents))
courseRouter.post('/:courseId/students', authMiddleware, authorize('LECTURER', 'ADMIN'), asyncHandler(addStudentToCourse))
courseRouter.post('/:courseId/import-students', authMiddleware, authorize('LECTURER', 'ADMIN'), asyncHandler(importStudents))
courseRouter.post('/:courseId/import-students-excel', authMiddleware, authorize('LECTURER', 'ADMIN'), upload.single('file'), asyncHandler(importStudentsFromExcel))
courseRouter.delete('/:courseId/students/:studentId', authMiddleware, authorize('LECTURER', 'ADMIN'), asyncHandler(removeStudentFromCourse))



courseRouter.get('/:courseId/announcements', authMiddleware, asyncHandler(announcementController.getAnnouncements))


courseRouter.post(
    '/:courseId/announcements', 
    authMiddleware, 
    authorize('LECTURER', 'ADMIN'), 
    asyncHandler(announcementController.createAnnouncement)
)

courseRouter.delete(
    '/:courseId/announcements/:annoId', 
    authMiddleware, 
    authorize('LECTURER', 'ADMIN'), 
    asyncHandler(announcementController.deleteAnnouncement)
)





courseRouter.get('/:courseId/materials', authMiddleware, asyncHandler(materialController.getMaterials))

courseRouter.post(
    '/:courseId/materials', 
    authMiddleware, 
    authorize('LECTURER', 'ADMIN'), 
    cloudUpload.array('attachments', 10), 
    asyncHandler(materialController.uploadMaterials)
)

courseRouter.patch(
    '/:courseId/materials/:materialId', 
    authMiddleware, 
    authorize('LECTURER', 'ADMIN'), 
    asyncHandler(materialController.updateMaterial)
)

courseRouter.delete(
    '/:courseId/materials/:materialId', 
    authMiddleware, 
    authorize('LECTURER', 'ADMIN'), 
    asyncHandler(materialController.deleteMaterial)
)

export default courseRouter