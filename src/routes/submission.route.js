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

// Sinh viên gửi phản hồi cho bài nộp của mình
submissionRoute.post(
    '/submissions/:id/feedback',
    authMiddleware,
    authorize('STUDENT'),
    submissionController.submitFeedback
)

// Sinh viên THU HỒI phản hồi 
submissionRoute.delete(
    '/submissions/:id/feedback',
    authMiddleware,
    authorize('STUDENT'),
    submissionController.revokeFeedback
)

// Giảng viên trả lời phản hồi
submissionRoute.post(
    '/submissions/:id/reply',
    authMiddleware,
    authorize('LECTURER'),
    submissionController.replyFeedback
)

// Giảng viên xem danh sách các bài đang có khiếu nại
submissionRoute.get(
    '/assignments/:id/feedbacks',
    authMiddleware,
    authorize('LECTURER'),
    submissionController.getFeedbacksByAssignment
)

export default submissionRoute