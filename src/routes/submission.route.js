import {Router} from 'express'
import upload from '../app/middleware/upload.middleware'
import submissionController from '../app/controllers/submission.controller'
import {authMiddleware} from '../app/middleware/auth.middleware'
import {authorize} from '../app/middleware/role.middleware'

const submissionRoute = Router()

submissionRoute.post(
    '/assignments/:id/submissions',
    authMiddleware,
    authorize('STUDENT'),
    upload.array('files', 10),
    submissionController.createSubmission
)

submissionRoute.get(
    '/assignments/:id/submissions/not-submitted',
    authMiddleware,
    authorize('LECTURER'),
    submissionController.getNotSubmittedStudents
)

submissionRoute.get(
    '/assignments/:id/submissions',
    authMiddleware,
    authorize('LECTURER'),
    submissionController.getSubmissionsByAssignment
)

submissionRoute.get(
    '/submissions/:id',
    authMiddleware,
    authorize('LECTURER'),
    submissionController.getSubmissionDetail
)
submissionRoute.post(
    '/submissions/:id/grade/ai',
    authMiddleware,
    submissionController.gradeSubmissionAI
)

submissionRoute.get(
    '/my/submissions',
    authMiddleware,
    authorize('STUDENT'),
    submissionController.getMySubmissions
)

submissionRoute.post(
    '/submissions/:id/feedback',
    authMiddleware,
    authorize('STUDENT'),
    submissionController.submitFeedback
)

submissionRoute.delete(
    '/submissions/:id/feedback',
    authMiddleware,
    authorize('STUDENT'),
    submissionController.revokeFeedback
)

submissionRoute.post(
    '/submissions/:id/reply',
    authMiddleware,
    authorize('LECTURER'),
    submissionController.replyFeedback
)

submissionRoute.patch(
    '/submissions/:id/score',
    authMiddleware,
    authorize('LECTURER'),
    submissionController.adjustScore
)

submissionRoute.get(
    '/assignments/:id/feedbacks',
    authMiddleware,
    authorize('LECTURER'),
    submissionController.getFeedbacksByAssignment
)

export default submissionRoute