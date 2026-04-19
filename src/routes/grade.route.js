import { Router } from 'express'
import gradeController from '@/app/controllers/grade.controller'
import { authMiddleware } from '@/app/middleware/auth.middleware'
import { authorize } from '@/app/middleware/role.middleware'
import { asyncHandler } from '@/utils/helpers'

const gradeRouter = Router({ mergeParams: true })

// PATCH /api/courses/:courseId/grades/students/:studentId/components/:componentId
gradeRouter.patch(
    '/students/:studentId/components/:componentId', 
    authMiddleware, 
    authorize('LECTURER'), 
    asyncHandler(gradeController.inputComponentGrade)
)

// PATCH /api/courses/:courseId/grades/students/:studentId/final
gradeRouter.patch(
    '/students/:studentId/final', 
    authMiddleware, 
    authorize('LECTURER'), 
    asyncHandler(gradeController.inputFinalGrade)
)

// GET /api/courses/:courseId/grades/students/:studentId/final
gradeRouter.get(
    '/students/:studentId/final', 
    authMiddleware, 
    asyncHandler(gradeController.getStudentFinalGrade)
)

export default gradeRouter