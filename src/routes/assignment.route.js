import {Router} from 'express'
import { authMiddleware } from '@/app/middleware/auth.middleware'
import { asyncHandler } from '@/utils/helpers'

import {
    getAssignmentsByCourse,
    createAssignment,
    getAssignmentById,
    updateAssignment,
    deleteAssignment
} from '@/app/controllers/assignment.controller'

const assignmentRouter = Router({ mergeParams: true })

// 1. Nhóm API đi qua đường dẫn /courses/:courseId/assignments
assignmentRouter.get('/', authMiddleware, asyncHandler(getAssignmentsByCourse))
assignmentRouter.post('/', authMiddleware, asyncHandler(createAssignment))

// 2. Nhóm API đi qua đường dẫn trực tiếp /assignments/:id
assignmentRouter.get('/:id', authMiddleware, asyncHandler(getAssignmentById))
assignmentRouter.put('/:id', authMiddleware, asyncHandler(updateAssignment))
assignmentRouter.delete('/:id', authMiddleware, asyncHandler(deleteAssignment))

export default assignmentRouter