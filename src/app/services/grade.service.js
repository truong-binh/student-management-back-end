import Course from '../../models/course.js'
import StudentGrade from '../../models/student-grade.js'
import Attendance from '../../models/attendance.js'
import Assignment from '../../models/assignment.js'
import Submission from '../../models/submission.js'
import { abort } from '@/utils/helpers'
import { notifyGradeUpdated } from './notification.service.js'

export const inputComponentGrade = async (courseId, studentId, componentId, score) => {
    let studentGrade = await StudentGrade.findOne({ course: courseId, student: studentId })
    if (!studentGrade) {
        studentGrade = new StudentGrade({ course: courseId, student: studentId, componentScores: [] })
    }

    // Vẫn giữ chốt chặn này để phối hợp với tính năng Export của bạn cùng nhóm
    if (studentGrade.isExported) abort(403, 'Điểm của lớp này đã được xuất và khóa vĩnh viễn.')
    if (studentGrade.isLocked) abort(403, 'Không thể sửa điểm thành phần vì sinh viên này đã có điểm Cuối kỳ.')

    const compIndex = studentGrade.componentScores.findIndex(c => c.componentId.toString() === componentId.toString())
    
    let oldScore = null
    if (compIndex > -1) {
        oldScore = studentGrade.componentScores[compIndex].score
        studentGrade.componentScores[compIndex].score = score
    } else {
        studentGrade.componentScores.push({ componentId, score })
    }

    if (oldScore !== null && oldScore !== score) {
        const course = await Course.findById(courseId).select('gradeComponents')
        const comp = course?.gradeComponents.find(c => c._id.toString() === componentId.toString())
        const componentName = comp ? comp.name : 'Thành phần'
        
        notifyGradeUpdated({ studentId, courseId, componentName, oldScore, newScore: score })
    }

    await studentGrade.save()
    return studentGrade
}

export const inputFinalGrade = async (courseId, studentId, score) => {
    const studentGrade = await StudentGrade.findOne({ course: courseId, student: studentId })
    if (!studentGrade) abort(404, 'Sinh viên chưa có dữ liệu bảng điểm')
    if (studentGrade.isExported) abort(403, 'Điểm của lớp này đã được xuất và khóa vĩnh viễn.')

    const oldScore = studentGrade.finalExamScore
    if (oldScore !== null && oldScore !== score) {
        notifyGradeUpdated({ studentId, courseId, componentName: 'Cuối kỳ', oldScore, newScore: score })
    }

    studentGrade.finalExamScore = score
    studentGrade.isLocked = true 
    
    await studentGrade.save()
    return studentGrade
}

export const calculateStudentFinalGrade = async (courseId, studentId) => {
    const course = await Course.findById(courseId).select('gradeComponents')
    if (!course || !course.gradeComponents || course.gradeComponents.length === 0) {
        abort(404, 'Lớp học chưa được thiết lập cấu hình điểm')
    }

    const studentGrade = await StudentGrade.findOne({ course: courseId, student: studentId })
    if (!studentGrade) return null

    let totalPercentage = 0
    let finalCalculatedScore = 0

    for (const comp of course.gradeComponents) {
        let actualScore = null

        if (comp.type === 'ATTENDANCE') {
            actualScore = await calculateAttendanceScore(courseId, studentId)
            if (actualScore < 7) {
                studentGrade.finalExamScore = 0
                studentGrade.isLocked = true
                await studentGrade.save()
            }
        } else if (comp.type === 'ASSIGNMENT') {
            // 🛡️ LOGIC ƯU TIÊN NHẬP TAY
            const savedComp = studentGrade.componentScores.find(c => c.componentId.toString() === comp._id.toString())
            if (savedComp && savedComp.score !== null) {
                actualScore = savedComp.score 
            } else {
                actualScore = await calculateAssignmentAvg(courseId, studentId)
            }
        } else if (comp.type === 'FINAL_EXAM') {
            actualScore = studentGrade.finalExamScore
        } else {
            const savedComp = studentGrade.componentScores.find(c => c.componentId.toString() === comp._id.toString())
            actualScore = savedComp ? savedComp.score : null
        }

        if (actualScore === null && comp.isMandatory) {
            return { status: 'INCOMPLETE', message: `Chưa có điểm cho cột bắt buộc: ${comp.name}` }
        }

        if (actualScore !== null) {
            finalCalculatedScore += (actualScore * comp.weight) / 100
            totalPercentage += comp.weight
        }
    }

    if (totalPercentage === 100) {
        return { status: 'COMPLETED', finalScore: Number(finalCalculatedScore.toFixed(2)) }
    }
    return { status: 'INCOMPLETE', message: 'Tổng % các điểm đã nhập chưa đủ 100%' }
}

const calculateAttendanceScore = async (courseId, studentId) => {
    const records = await Attendance.find({ course: courseId, student: studentId }).lean()
    let score = 10
    for (const record of records) {
        if (record.status === 'ABSENT') score -= 1
        if (record.status === 'LATE' || record.status === 'EXCUSED') score -= 0.5
    }
    return score < 0 ? 0 : score
}

const calculateAssignmentAvg = async (courseId, studentId) => {
    const totalAssignments = await Assignment.countDocuments({ courseId: courseId })
    if (totalAssignments === 0) return 10 

    const assignmentIds = await Assignment.find({ courseId: courseId }).select('_id').lean()
    const ids = assignmentIds.map(a => a._id)

    const submissions = await Submission.find({ 
        assignment: { $in: ids }, 
        student: studentId,
        status: 'GRADED'
    }).lean()

    const totalScore = submissions.reduce((sum, sub) => sum + (sub.score || 0), 0)
    return totalScore / totalAssignments
}