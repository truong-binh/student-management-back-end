import mongoose from 'mongoose'
import Assignment from '@/models/assignment'
import Course from '@/models/course'
import { abort } from '@/utils/helpers'

// ==========================================
// CÁC HÀM TIỆN ÍCH (HELPERS LÀM SẠCH CODE)
// ==========================================

// 1. Chặn lỗi 500 khi ID truyền vào không đúng chuẩn MongoDB
const validateObjectId = (id, message = 'Định dạng ID không hợp lệ') => {
    if (!mongoose.Types.ObjectId.isValid(id)) {
        abort(400, message)
    }
}

// 2. Kiểm tra Quyền Sở Hữu Khóa Học
const checkCourseOwnership = async (courseId, lecturerId) => {
    validateObjectId(courseId, 'ID Khóa học không hợp lệ')
    
    const course = await Course.findById(courseId).lean()
    if (!course) {
        abort(404, 'Không tìm thấy khóa học')
    }

    // Nếu ID giảng viên tạo khóa học KHÁC với ID giảng viên đang đăng nhập -> Chặn!
    if (course.lecturerId.toString() !== lecturerId.toString()) {
        abort(403, 'Chỉ giảng viên tạo khóa học mới có quyền quản lý bài tập của khóa này')
    }
    return course
}

// 3. Tính toán Trạng thái Động (Dynamic Status)
const formatAssignmentStatus = (assignment) => {
    const now = new Date()
    const dueDate = new Date(assignment.dueDate)
    
    // Gắn thêm trường status vào object trước khi trả về Frontend
    return {
        ...assignment,
        status: now > dueDate ? 'Quá hạn' : 'Đang mở'
    }
}

// ==========================================
// CÁC HÀM XỬ LÝ LOGIC CHÍNH (SERVICES)
// ==========================================

export const createAssignmentService = async (courseId, lecturerId, data) => {
    const { title, description, fileUrl, dueDate, maxScore } = data

    // 1. Kiểm tra quyền sở hữu khóa học
    await checkCourseOwnership(courseId, lecturerId)

    // 2. Validate dữ liệu đầu vào
    if (!title || !dueDate) {
        abort(400, 'Tiêu đề và hạn nộp bài là bắt buộc')
    }

    // 3. Chặn ngày nộp ở quá khứ
    const parsedDueDate = new Date(dueDate)
    if (parsedDueDate <= new Date()) {
        abort(400, 'Hạn nộp bài phải là một thời điểm trong tương lai')
    }

    // 4. Lưu vào Database
    const assignment = await Assignment.create({
        courseId,
        title: title.trim(),
        description: description?.trim(),
        fileUrl: fileUrl?.trim(),
        dueDate: parsedDueDate,
        maxScore: typeof maxScore !== 'undefined' ? Number(maxScore) : 10
    })

    return formatAssignmentStatus(assignment.toObject())
}

export const getAssignmentsByCourseService = async (courseId) => {
    validateObjectId(courseId, 'ID Khóa học không hợp lệ')

    // Lấy toàn bộ bài tập của khóa học, sắp xếp bài mới nhất lên đầu
    const assignments = await Assignment.find({ courseId })
        .sort({ createdAt: -1 })
        .lean()

    // Chạy qua từng bài tập và nhét thêm chữ "Đang mở" / "Quá hạn" vào
    return assignments.map(formatAssignmentStatus)
}

export const getAssignmentByIdService = async (id) => {
    validateObjectId(id, 'ID Bài tập không hợp lệ')

    const assignment = await Assignment.findById(id).lean()
    
    if (!assignment) {
        abort(404, 'Không tìm thấy bài tập')
    }

    return formatAssignmentStatus(assignment)
}

export const updateAssignmentService = async (id, lecturerId, updateData) => {
    validateObjectId(id, 'ID Bài tập không hợp lệ')

    // 1. Tìm bài tập để lấy ra courseId
    const existingAssignment = await Assignment.findById(id).lean()
    if (!existingAssignment) {
        abort(404, 'Không tìm thấy bài tập để cập nhật')
    }

    // 2. Kiểm tra quyền sở hữu của Khóa học chứa bài tập này
    await checkCourseOwnership(existingAssignment.courseId, lecturerId)

    // 3. Lọc và Validate dữ liệu cập nhật
    const { title, description, fileUrl, dueDate, maxScore } = updateData
    const updatePayload = {}

    if (title) updatePayload.title = title.trim()
    if (typeof description !== 'undefined') updatePayload.description = description.trim()
    if (typeof fileUrl !== 'undefined') updatePayload.fileUrl = fileUrl.trim()
    if (typeof maxScore !== 'undefined') updatePayload.maxScore = Number(maxScore)
    
    // Nếu có đổi ngày nộp, phải check xem ngày đó có hợp lệ không
    if (dueDate) {
        const parsedDueDate = new Date(dueDate)
        if (parsedDueDate <= new Date()) {
            abort(400, 'Hạn nộp bài phải là một thời điểm trong tương lai')
        }
        updatePayload.dueDate = parsedDueDate
    }

    // 4. Cập nhật vào Database
    const updatedAssignment = await Assignment.findByIdAndUpdate(
        id, 
        updatePayload, 
        { new: true, runValidators: true }
    ).lean()

    return formatAssignmentStatus(updatedAssignment)
}

export const deleteAssignmentService = async (id, lecturerId) => {
    validateObjectId(id, 'ID Bài tập không hợp lệ')

    // 1. Tìm bài tập
    const existingAssignment = await Assignment.findById(id).lean()
    if (!existingAssignment) {
        abort(404, 'Không tìm thấy bài tập để xóa')
    }

    // 2. Kiểm tra quyền sở hữu
    await checkCourseOwnership(existingAssignment.courseId, lecturerId)

    // 3. Xóa sổ
    await Assignment.findByIdAndDelete(id)
    
    return true
}