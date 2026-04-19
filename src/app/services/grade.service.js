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

    studentGrade.markModified('componentScores')

    // Lấy thông tin Course để dùng cho cả Thông báo và Map Tên hiển thị
    const course = await Course.findById(courseId).select('gradeComponents')

    if (oldScore !== null && oldScore !== score) {
        const comp = course?.gradeComponents.find(c => c._id.toString() === componentId.toString())
        const componentName = comp ? comp.name : 'Thành phần'
        notifyGradeUpdated({ studentId, courseId, componentName, oldScore, newScore: score })
    }

    await studentGrade.save()

    // 💡 NÂNG CẤP: Ghép thêm 'name' vào response trả về cho Frontend dễ đọc
    const resultObj = studentGrade.toObject()
    resultObj.componentScores = resultObj.componentScores.map(scoreItem => {
        const comp = course?.gradeComponents.find(c => c._id.toString() === scoreItem.componentId.toString())
        return {
            ...scoreItem,
            name: comp ? comp.name : 'Không xác định' // Gắn tên vào đây
        }
    })

    return resultObj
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

    // 💡 ĐỒNG BỘ: Ghép thêm 'name' vào response trả về giống API nhập điểm thành phần
    const course = await Course.findById(courseId).select('gradeComponents')
    const resultObj = studentGrade.toObject()
    
    resultObj.componentScores = resultObj.componentScores.map(scoreItem => {
        const comp = course?.gradeComponents.find(c => c._id.toString() === scoreItem.componentId.toString())
        return {
            ...scoreItem,
            name: comp ? comp.name : 'Không xác định'
        }
    })

    return resultObj
}

export const calculateStudentFinalGrade = async (courseId, studentId) => {
    const course = await Course.findById(courseId).select('gradeComponents')
    if (!course || !course.gradeComponents || course.gradeComponents.length === 0) {
        abort(404, 'Lớp học chưa được thiết lập cấu hình điểm')
    }

    // 🛡️ NÂNG CẤP: Populate thêm thông tin sinh viên
    const studentGrade = await StudentGrade.findOne({ course: courseId, student: studentId })
        .populate('student', 'userCode fullName email')
        
    if (!studentGrade) return null

    let totalPercentage = 0
    let finalCalculatedScore = 0
    const componentDetails = [] // 🛡️ NÂNG CẤP: Mảng chứa chi tiết từng đầu điểm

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
            // Logic ưu tiên nhập tay đã chốt
            const savedComp = studentGrade.componentScores.find(c => c.componentId.toString() === comp._id.toString())
            if (savedComp && savedComp.score !== null) {
                actualScore = savedComp.score 
            } else {
                actualScore = await calculateAssignmentAvg(courseId, studentId)
            }
        } else if (comp.type === 'FINAL_EXAM') {
            actualScore = studentGrade.finalExamScore
        } else {
            // Cho các type còn lại (MIDTERM, OTHER...)
            const savedComp = studentGrade.componentScores.find(c => c.componentId.toString() === comp._id.toString())
            actualScore = savedComp ? savedComp.score : null
        }

        // Đẩy thông tin vào mảng chi tiết
        componentDetails.push({
            componentId: comp._id,
            name: comp.name,
            type: comp.type,
            weight: comp.weight,
            score: actualScore
        })

        if (actualScore === null && comp.isMandatory) {
            return { 
                status: 'INCOMPLETE', 
                message: `Chưa có điểm cho cột bắt buộc: ${comp.name}`,
                student: studentGrade.student,
                components: componentDetails
            }
        }

        if (actualScore !== null) {
            finalCalculatedScore += (actualScore * comp.weight) / 100
            totalPercentage += comp.weight
        }
    }

    if (totalPercentage === 100) {
        return { 
            status: 'COMPLETED', 
            finalScore: Number(finalCalculatedScore.toFixed(2)),
            student: studentGrade.student, // Trả về info SV
            components: componentDetails   // Trả về chi tiết điểm
        }
    }
    return { 
        status: 'INCOMPLETE', 
        message: 'Tổng % các điểm đã nhập chưa đủ 100%',
        student: studentGrade.student,
        components: componentDetails
    }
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