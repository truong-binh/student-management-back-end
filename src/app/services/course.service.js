import mongoose from 'mongoose'
import Course from '@/models/course'
import { abort } from '@/utils/helpers'

// Hàm tiện ích: Ngăn lỗi 500 khi ID trên URL nhập bừa bãi không đúng chuẩn MongoDB
const validateObjectId = (id) => {
    if (!mongoose.Types.ObjectId.isValid(id)) {
        abort(400, 'Định dạng ID khóa học không hợp lệ')
    }
}

export const createCourseService = async (data) => {
    const { courseCode, courseName, semester, credits, description, lecturerId } = data

    // 1. Kiểm tra thiếu trường bắt buộc
    if (!courseCode || !courseName || !semester) {
        abort(400, 'Mã khóa học, tên khóa học và học kỳ là bắt buộc')
    }

    // 2. Validate Mã khóa học: Không khoảng trắng, không ký tự đặc biệt
    const codeRegex = /^[a-zA-Z0-9]+$/
    if (!codeRegex.test(courseCode.trim())) {
        abort(400, 'Mã khóa học chỉ được chứa chữ cái và số, không khoảng trắng hay ký tự đặc biệt')
    }

    // 3. Validate Tên khóa học: Độ dài hợp lý
    if (courseName.trim().length > 100) {
        abort(400, 'Tên khóa học không được vượt quá 100 ký tự')
    }

    // 4. Validate Tín chỉ: Phải là số và nằm trong khoảng 1-10
    const parsedCredits = Number(credits)
    if (isNaN(parsedCredits) || parsedCredits < 1 || parsedCredits > 10) {
        abort(400, 'Số tín chỉ phải là một số hợp lệ từ 1 đến 10')
    }

    const normalizedCode = courseCode.trim().toUpperCase()
    const existingCourse = await Course.findOne({ courseCode: normalizedCode }).lean()
    
    if (existingCourse) {
        abort(409, 'Mã khóa học này đã tồn tại trong hệ thống')
    }
    
    const course = await Course.create({
        courseCode: normalizedCode,
        courseName: courseName.trim(),
        semester: semester.trim(),
        credits: parsedCredits,
        description: description?.trim(),
        lecturerId
    })

    return course
}

export const getAllCoursesService = async (query = {}) => {
    const { page = 1, limit = 10, search } = query

    const pageNumber = Math.max(1, parseInt(page, 10) || 1)
    const limitNumber = Math.max(1, parseInt(limit, 10) || 10)
    
    const skip = (pageNumber - 1) * limitNumber

    const filter = {}
    if (search) {
        filter.$or = [
            { courseCode: { $regex: search.trim(), $options: 'i' } },
            { courseName: { $regex: search.trim(), $options: 'i' } }
        ]
    }

    // Đếm tổng số khóa học thỏa mãn điều kiện
    const totalCourses = await Course.countDocuments(filter)

    // Lấy dữ liệu đã phân trang
    const courses = await Course.find(filter)
        .populate('lecturerId', 'fullName email userCode -_id')
        .skip(skip)
        .limit(limitNumber)
        .sort({ createdAt: -1 }) // Sắp xếp mới nhất lên đầu
        .lean()

    // Trả về cấu trúc JSON chuẩn mực cho Frontend
    return {
        items: courses,
        pagination: {
            totalItems: totalCourses,
            currentPage: pageNumber,
            itemsPerPage: limitNumber,
            totalPages: Math.ceil(totalCourses / limitNumber)
        }
    }
}

export const getCourseByIdService = async (id) => {
    validateObjectId(id) // Chặn lỗi 500 trước khi query

    const course = await Course.findById(id)
        .populate('lecturerId', 'fullName email userCode')
        .lean()

    if (!course) {
        abort(404, 'Không tìm thấy khóa học')
    }
    return course
}

export const updateCourseService = async (id, updateData) => {
    validateObjectId(id)

    const { courseCode, courseName, semester, credits, description } = updateData
    
    // 1. Fix lỗi Unexpected use of undefined
    if (typeof credits !== 'undefined') {
        const parsedCredits = Number(credits)
        if (isNaN(parsedCredits) || parsedCredits < 1 || parsedCredits > 10) {
            abort(400, 'Số tín chỉ phải là một số hợp lệ từ 1 đến 10')
        }
    }

    if (courseName && courseName.trim().length > 100) {
        abort(400, 'Tên khóa học không được vượt quá 100 ký tự')
    }

    // 2. Fix lỗi 'updatePayload' is never reassigned (Đổi let thành const)
    const updatePayload = { courseName, semester, credits, description }

    if (courseCode) {
        const codeRegex = /^[a-zA-Z0-9]+$/
        if (!codeRegex.test(courseCode.trim())) {
            abort(400, 'Mã khóa học chỉ được chứa chữ cái và số')
        }
        
        const normalizedCode = courseCode.trim().toUpperCase()
        const existingCourse = await Course.findOne({ 
            courseCode: normalizedCode, 
            _id: { $ne: id } 
        }).lean()

        if (existingCourse) {
            abort(409, 'Mã khóa học này đã bị trùng với một khóa học khác')
        }
        
        // Dùng const vẫn có thể thêm/sửa thuộc tính (property) bên trong object bình thường
        updatePayload.courseCode = normalizedCode
    }

    const updatedCourse = await Course.findByIdAndUpdate(
        id, 
        updatePayload, 
        { new: true, runValidators: true }
    ).populate('lecturerId', 'fullName email userCode').lean()

    if (!updatedCourse) {
        abort(404, 'Không tìm thấy khóa học để cập nhật')
    }

    return updatedCourse
}

export const deleteCourseService = async (id) => {
    validateObjectId(id)

    const deletedCourse = await Course.findByIdAndDelete(id)
    
    if (!deletedCourse) {
        abort(404, 'Không tìm thấy khóa học để xóa')
    }
    
    return true
}