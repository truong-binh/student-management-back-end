import { Router } from 'express'
import { authMiddleware } from '@/app/middleware/auth.middleware'
import { asyncHandler } from '@/utils/helpers'

import upload from '@/app/middleware/upload.middleware' 

import {
    getAssignmentsByCourse,
    createAssignment,
    getAssignmentById,
    updateAssignment,
    deleteAssignment
} from '@/app/controllers/assignment.controller'

const assignmentRouter = Router({ mergeParams: true })


assignmentRouter.get('/', authMiddleware, asyncHandler(getAssignmentsByCourse))


assignmentRouter.post('/', authMiddleware, upload.single('file'), asyncHandler(createAssignment))

assignmentRouter.put('/:id', authMiddleware, upload.single('file'), asyncHandler(updateAssignment))

assignmentRouter.get('/:id', authMiddleware, asyncHandler(getAssignmentById))
assignmentRouter.delete('/:id', authMiddleware, asyncHandler(deleteAssignment))

export default assignmentRouter