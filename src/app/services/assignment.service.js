import mongoose from 'mongoose'
import Assignment from '@/models/assignment'
import Course from '@/models/course'
import { abort } from '@/utils/helpers'
import CourseStudent from '@/models/course-student'
import { notifyAssignmentNew } from './notification.service'


const validateObjectId = (id, message = 'Định dạng ID không hợp lệ') => {
    if (!mongoose.Types.ObjectId.isValid(id)) {
        abort(400, message)
    }
}

const checkCourseOwnership = async (courseId, lecturerId) => {
    validateObjectId(courseId, 'ID Khóa học không hợp lệ')
    
    const course = await Course.findById(courseId).lean()
    if (!course) {
        abort(404, 'Không tìm thấy khóa học')
    }

    if (course.lecturerId.toString() !== lecturerId.toString()) {
        abort(403, 'Chỉ giảng viên tạo khóa học mới có quyền quản lý bài tập của khóa này')
    }
    return course
}

const checkCourseAccess = async (courseId, user) => {
    const userId = user.id || user._id
    const role = user.role?.toUpperCase()

    if (role === 'LECTURER') {
        const course = await Course.findById(courseId).lean()
        if (course.lecturerId.toString() !== userId.toString()) {
            abort(403, 'Bạn không phải giảng viên của khóa học này')
        }
    } else if (role === 'STUDENT') {
        const isEnrolled = await CourseStudent.exists({ 
            course: courseId, 
            student: userId 
        })
        if (!isEnrolled) {
            abort(403, 'Bạn chưa được thêm vào lớp học này')
        }
    }
}

const formatAssignmentStatus = (assignment) => {
    const now = new Date()
    const dueDate = new Date(assignment.dueDate)
    
    const pad = (num) => num.toString().padStart(2, '0')
    
    const dueDateFormatted = `${pad(dueDate.getHours())}:${pad(dueDate.getMinutes())} - ${pad(dueDate.getDate())}/${pad(dueDate.getMonth() + 1)}/${dueDate.getFullYear()}`

    return {
        ...assignment,
        dueDateFormatted, 
        status: now > dueDate ? 'Quá hạn' : 'Đang mở'
    }
}

export const createAssignmentService = async (courseId, lecturerId, data) => {
    const { title, description, fileUrl, dueDate, maxScore } = data

    await checkCourseOwnership(courseId, lecturerId)

    if (!title || !dueDate) {
        abort(400, 'Tiêu đề và hạn nộp bài là bắt buộc')
    }

    if (title.trim().length > 200) {
        abort(400, 'Tiêu đề bài tập không được vượt quá 200 ký tự')
    }

    const parsedDueDate = new Date(dueDate)
    if (isNaN(parsedDueDate.getTime())) {
        abort(400, 'Định dạng ngày tháng hạn nộp không hợp lệ')
    }
    if (parsedDueDate <= new Date()) {
        abort(400, 'Hạn nộp bài phải là một thời điểm trong tương lai')
    }

    const parsedScore = typeof maxScore !== 'undefined' ? Number(maxScore) : 10
    if (isNaN(parsedScore) || parsedScore <= 0 || parsedScore > 100) {
        abort(400, 'Điểm tối đa phải là một số lớn hơn 0 và nhỏ hơn hoặc bằng 100')
    }

    const assignment = await Assignment.create({
        courseId,
        title: title.trim(),
        description: description?.trim(),
        fileUrl: fileUrl?.trim(),
        dueDate: parsedDueDate,
        maxScore: parsedScore
    })

    notifyAssignmentNew(assignment._id).catch((err) =>
        console.error('[Notification] notifyAssignmentNew failed:', err)
    )

    return formatAssignmentStatus(assignment.toObject())
}

export const getAssignmentsByCourseService = async (courseId, user) => {
    await checkCourseAccess(courseId, user)
    validateObjectId(courseId, 'ID Khóa học không hợp lệ')

    await checkCourseAccess(courseId, user)

    const course = await Course.findById(courseId).select('courseName').lean()
    if (!course) {
        abort(404, 'Không tìm thấy khóa học')
    }

    const assignments = await Assignment.find({ courseId })
        .sort({ createdAt: -1 })
        .lean()

    const formattedAssignments = assignments.map(assignment => formatAssignmentStatus(assignment))

    return {
        courseName: course.courseName, // Thêm trường này
        assignments: formattedAssignments
    }
}

export const getAssignmentByIdService = async (id, user) => {
    validateObjectId(id, 'ID Bài tập không hợp lệ')

    const assignment = await Assignment.findById(id).lean()
    
    if (!assignment) {
        abort(404, 'Không tìm thấy bài tập')
    }

    await checkCourseAccess(assignment.courseId, user)
    const course = await Course.findById(assignment.courseId).select('courseName').lean()
    const formattedAssignment = formatAssignmentStatus(assignment)

    return {
        ...formattedAssignment,
        courseName: course ? course.courseName : null
    }
}

export const updateAssignmentService = async (id, lecturerId, updateData) => {
    validateObjectId(id, 'ID Bài tập không hợp lệ')

    const existingAssignment = await Assignment.findById(id).lean()
    if (!existingAssignment) {
        abort(404, 'Không tìm thấy bài tập để cập nhật')
    }

    await checkCourseOwnership(existingAssignment.courseId, lecturerId)

    const { title, description, fileUrl, dueDate, maxScore } = updateData
    const updatePayload = {}

    if (title) {
        if (title.trim().length > 200) abort(400, 'Tiêu đề bài tập không được vượt quá 200 ký tự')
        updatePayload.title = title.trim()
    }
    
    if (typeof description !== 'undefined') updatePayload.description = description.trim()
    if (typeof fileUrl !== 'undefined') updatePayload.fileUrl = fileUrl.trim()
    
    if (typeof maxScore !== 'undefined') {
        const parsedScore = Number(maxScore)
        if (isNaN(parsedScore) || parsedScore <= 0 || parsedScore > 100) {
            abort(400, 'Điểm tối đa phải là một số lớn hơn 0 và nhỏ hơn hoặc bằng 100')
        }
        updatePayload.maxScore = parsedScore
    }
    
    if (dueDate) {
        const parsedDueDate = new Date(dueDate)
        if (isNaN(parsedDueDate.getTime())) {
            abort(400, 'Định dạng ngày tháng hạn nộp không hợp lệ')
        }
        if (parsedDueDate <= new Date()) {
            abort(400, 'Hạn nộp bài phải là một thời điểm trong tương lai')
        }
        updatePayload.dueDate = parsedDueDate
    }

    const updatedAssignment = await Assignment.findByIdAndUpdate(
        id, 
        updatePayload, 
        { new: true, runValidators: true }
    ).lean()

    return formatAssignmentStatus(updatedAssignment)
}

export const deleteAssignmentService = async (id, lecturerId) => {
    validateObjectId(id, 'ID Bài tập không hợp lệ')

    const existingAssignment = await Assignment.findById(id).lean()
    if (!existingAssignment) {
        abort(404, 'Không tìm thấy bài tập để xóa')
    }

    await checkCourseOwnership(existingAssignment.courseId, lecturerId)

    await Assignment.findByIdAndDelete(id)
    
    return true
}