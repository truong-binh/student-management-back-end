import * as gradeService from '../services/grade.service.js'

class GradeController {
    async inputComponentGrade(req, res, next) {
        try {
            const { courseId, studentId, componentId } = req.params
            const { score } = req.body
            const result = await gradeService.inputComponentGrade(courseId, studentId, componentId, score)
            res.status(200).json({ success: true, message: 'Cập nhật thành công', data: result })
        } catch (error) { next(error) }
    }

    async inputFinalGrade(req, res, next) {
        try {
            const { courseId, studentId } = req.params
            const { score } = req.body
            const result = await gradeService.inputFinalGrade(courseId, studentId, score)
            res.status(200).json({ success: true, message: 'Đã cập nhật và khóa', data: result })
        } catch (error) { next(error) }
    }

    async getStudentFinalGrade(req, res, next) {
        try {
            const { courseId, studentId } = req.params
            const role = req.user.role?.toUpperCase()
            if (role === 'STUDENT' && req.user.id.toString() !== studentId) {
                return res.status(403).json({ success: false, message: 'Không có quyền xem điểm người khác' })
            }
            const result = await gradeService.calculateStudentFinalGrade(courseId, studentId)
            res.status(200).json({ success: true, message: 'Thành công', data: result })
        } catch (error) { next(error) }
    }
}
export default new GradeController()