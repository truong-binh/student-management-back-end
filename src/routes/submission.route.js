import {Router} from 'express'
import upload from '../app/middleware/upload.middleware'
import submissionController from '../app/controllers/submission.controller'
import {authMiddleware} from '../app/middleware/auth.middleware'
import {authorize} from '../app/middleware/role.middleware'

const submissionRoute = Router()

// Sinh viên nộp bài
submissionRoute.post(
    '/assignments/:id/submissions',
    authMiddleware,
    authorize('STUDENT'),
    upload.single('file'),
    submissionController.createSubmission
)

// Giảng viên xem danh sách sinh viên chưa nộp
submissionRoute.get(
    '/assignments/:id/submissions/not-submitted',
    authMiddleware,
    authorize('LECTURER'),
    submissionController.getNotSubmittedStudents
)

// Giảng viên xem danh sách bài nộp của một assignment
submissionRoute.get(
    '/assignments/:id/submissions',
    authMiddleware,
    authorize('LECTURER'),
    submissionController.getSubmissionsByAssignment
)

// Giảng viên xem chi tiết một bài nộp
submissionRoute.get(
    '/submissions/:id',
    authMiddleware,
    authorize('LECTURER'),
    submissionController.getSubmissionDetail
)

// Giảng viên chấm điểm tự động bằng AI cho một bài nộp
submissionRoute.post(
    '/submissions/:id/grade/ai',
    authMiddleware,
    authorize('LECTURER'),
    submissionController.gradeSubmissionAI
)

// Sinh viên xem tất cả bài nộp của mình
submissionRoute.get(
    '/my/submissions',
    authMiddleware,
    authorize('STUDENT'),
    submissionController.getMySubmissions
)

export default submissionRoute