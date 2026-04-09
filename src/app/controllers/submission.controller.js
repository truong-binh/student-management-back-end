import submissionService from '../services/submission.service.js'

class SubmissionController {

    async createSubmission(req, res, next) {
        try {
            const assignmentId = req.params.id
            const studentId = req.user.id
            const files = req.files

            if (!files) {
                return res.status(400).json({
                    success: false,
                    message: 'Vui lòng upload file',
                })
            }

            const result = await submissionService.createSubmission({
                assignmentId,
                studentId,
                files,
            })

            res.status(201).json({
                success: true,
                message: 'Nộp bài thành công',
                data: result,
            })
        } catch (error) {
            next(error)
        }
    }

    async getSubmissionsByAssignment(req, res, next) {
        try {
            const assignmentId = req.params.id
            const lecturerId = req.user.id 

            const result = await submissionService.getSubmissionsByAssignment({
                assignmentId,
                lecturerId,
            })

            res.json({
                success: true,
                message: 'Lấy danh sách bài nộp thành công',
                data: result,
            })
        } catch (error) {
            next(error)
        }
    }

    async getSubmissionDetail(req, res, next) {
        try {
            const {id} = req.params
            const lecturerId = req.user.id 

            const result = await submissionService.getSubmissionDetail({
                submissionId: id,
                lecturerId,  
            })

            res.json({
                success: true,
                message: 'Lấy chi tiết bài nộp thành công',
                data: result,
            })
        } catch (error) {
            next(error)
        }
    }

    async getMySubmissions(req, res, next) {
        try {
            const studentId = req.user.id

            const result = await submissionService.getMySubmissions({
                studentId,
            })

            res.json({
                success: true,
                message: 'Lấy danh sách bài nộp của bạn thành công',
                data: result,
            })
        } catch (error) {
            next(error)
        }
    }

    async gradeSubmissionAI(req, res, next) {
        try {
            const {id} = req.params
            const user = req.user 

            const result = await submissionService.gradeSubmissionAI({
                submissionId: id,
                user, 
            })

            res.json({
                success: true,
                message: 'Chấm điểm tự động bằng AI thành công',
                data: result,
            })
        } catch (error) {
            next(error)
        }
    }

    async getNotSubmittedStudents(req, res, next) {
        try {
            const assignmentId = req.params.id
            const result = await submissionService.getNotSubmittedStudents({ assignmentId })
            res.json({
                success: true,
                message: 'Danh sách sinh viên chưa nộp bài',
                data: result,
            })
        } catch (error) {
            next(error)
        }
    }

    ///xử lý feedback
    async submitFeedback(req, res, next) {
        try {
            const submissionId = req.params.id
            const studentId = req.user.id
            const { content } = req.body

            const result = await submissionService.submitFeedback({
                submissionId,
                studentId,
                content
            })

            res.json({
                success: true,
                message: 'Gửi phản hồi thành công',
                data: result,
            })
        } catch (error) {
            next(error)
        }
    }

    async revokeFeedback(req, res, next) {
        try {
            const submissionId = req.params.id
            const studentId = req.user.id

            const result = await submissionService.revokeFeedback({
                submissionId,
                studentId
            })

            res.json({
                success: true,
                message: 'Đã thu hồi phản hồi thành công',
                data: result,
            })
        } catch (error) {
            next(error)
        }
    }

    async replyFeedback(req, res, next) {
        try {
            const submissionId = req.params.id
            const lecturerId = req.user.id
            const { content } = req.body

            const result = await submissionService.replyFeedback({
                submissionId,
                lecturerId,
                content
            })

            res.json({
                success: true,
                message: 'Đã trả lời phản hồi của sinh viên',
                data: result,
            })
        } catch (error) {
            next(error)
        }
    }

    async adjustScore(req, res, next) {
        try {
            const submissionId = req.params.id
            const lecturerId = req.user.id
            const { score } = req.body
    
            const result = await submissionService.adjustScore({
                submissionId,
                lecturerId,
                newScore: score,
            })
    
            res.json({
                success: true,
                message: `Điều chỉnh điểm thành công: ${result.adjusted.oldScore} → ${result.adjusted.newScore}`,
                data: result,
            })
        } catch (error) {
            next(error)
        }
    }

    async getFeedbacksByAssignment(req, res, next) {
        try {
            const assignmentId = req.params.id
            const lecturerId = req.user.id 

            const result = await submissionService.getFeedbacksByAssignment({
                assignmentId,
                lecturerId
            })

            res.json({
                success: true,
                message: 'Lấy danh sách phản hồi thành công',
                data: result,
            })
        } catch (error) {
            next(error)
        }
    }
}

export default new SubmissionController()