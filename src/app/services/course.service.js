import mongoose from 'mongoose'
import Course from '@/models/course'
import CourseStudent from '@/models/course-student' 
import StudentGrade from '@/models/student-grade' // 🛡️ MỚI THÊM: Import bảng điểm để check khóa
import { abort } from '@/utils/helpers'

const validateObjectId = (id) => {
    if (!mongoose.Types.ObjectId.isValid(id)) {
        abort(400, 'Định dạng ID khóa học không hợp lệ')
    }
}

const checkCourseAccessAndOwnership = async (courseId, user, action = 'view') => {
    const userId = user.id || user._id
    const role = user.role?.toUpperCase()

    const course = await Course.findById(courseId).lean()
    if (!course) {
        abort(404, 'Không tìm thấy khóa học')
    }

    if (role === 'LECTURER') {
        if (course.lecturerId.toString() !== userId.toString()) {
            abort(403, 'Bạn không có quyền thao tác trên khóa học này')
        }
    } else if (role === 'STUDENT') {
        if (action !== 'view') {
            abort(403, 'Sinh viên không có quyền thao tác này')
        }
        
        const isEnrolled = await CourseStudent.exists({ 
            course: courseId, 
            student: userId 
        })
        if (!isEnrolled) {
            abort(403, 'Bạn không có quyền xem thông tin khóa học này')
        }
    }
    
    return course
}

// 🛡️ MỚI THÊM: Helper kiểm tra cấu trúc điểm (Dùng chung cho cả Create và Update)
export const validateGradeComponents = (components) => {
    if (!components || !Array.isArray(components) || components.length === 0) {
        abort(400, 'Khóa học phải có cấu trúc điểm (gradeComponents)')
    }
    const totalWeight = components.reduce((sum, comp) => sum + Number(comp.weight), 0)
    if (totalWeight !== 100) {
        abort(400, `Tổng hệ số điểm phải bằng 100%. Hiện tại đang là ${totalWeight}%`)
    }
    
    const hasAttendance = components.some(c => c.type === 'ATTENDANCE')
    const hasFinal = components.some(c => c.type === 'FINAL_EXAM')
    if (!hasAttendance || !hasFinal) {
        abort(400, 'Cấu trúc điểm bắt buộc phải có Điểm danh và Điểm cuối kỳ')
    }
}

export const createCourseService = async (data) => {
    // Tách dữ liệu từ cấu trúc gộp (courseInfo)
    const { courseInfo, gradeComponents, lecturerId } = data
    
    // Nếu không truyền courseInfo thì gán object rỗng để không bị lỗi undefined
    const { courseCode, courseName, semester, credits, description } = courseInfo || {}
    
    if (!courseCode || !courseName || !semester) {
        abort(400, 'Mã khóa học, tên khóa học và học kỳ là bắt buộc')
    }

    const codeRegex = /^[a-zA-Z0-9]+$/
    if (!codeRegex.test(courseCode.trim())) {
        abort(400, 'Mã khóa học chỉ được chứa chữ cái và số, không khoảng trắng hay ký tự đặc biệt')
    }

    if (courseName.trim().length > 100) {
        abort(400, 'Tên khóa học không được vượt quá 100 ký tự')
    }

    const parsedCredits = Number(credits)
    if (isNaN(parsedCredits) || parsedCredits < 1 || parsedCredits > 10) {
        abort(400, 'Số tín chỉ phải là một số hợp lệ từ 1 đến 10')
    }

    // 🛡️ MỚI THÊM: Kiểm tra tính hợp lệ của cấu trúc điểm ngay lúc tạo
    validateGradeComponents(gradeComponents)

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
        lecturerId,
        gradeComponents // 🛡️ MỚI THÊM: Lưu luôn cấu trúc điểm
    })

    return course
}

export const getAllCoursesService = async (query = {}, user) => {
    const { page = 1, limit = 10, search } = query
    const userId = user.id || user._id
    const role = user.role?.toUpperCase()

    const pageNumber = Math.max(1, parseInt(page, 10) || 1)
    const limitNumber = Math.max(1, parseInt(limit, 10) || 10)
    
    const skip = (pageNumber - 1) * limitNumber

    const filter = {}

    if (role === 'LECTURER') {
        filter.lecturerId = userId
    } else if (role === 'STUDENT') {
        const enrollments = await CourseStudent.find({ student: userId })
            .select('course')
            .lean()
        const enrolledCourseIds = enrollments.map(enroll => enroll.course)
        filter._id = { $in: enrolledCourseIds }
    }

    if (search) {
        filter.$or = [
            { courseCode: { $regex: search.trim(), $options: 'i' } },
            { courseName: { $regex: search.trim(), $options: 'i' } }
        ]
    }

    const totalCourses = await Course.countDocuments(filter)

    const courses = await Course.find(filter)
        .populate('lecturerId', 'fullName email userCode -_id')
        .skip(skip)
        .limit(limitNumber)
        .sort({ createdAt: -1 }) 
        .lean()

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

export const getCourseByIdService = async (id, user) => {
    validateObjectId(id) 

    const course = await checkCourseAccessAndOwnership(id, user, 'view')
    
    const populatedCourse = await Course.findById(id)
        .populate('lecturerId', 'fullName email userCode')
        .lean()

    return populatedCourse
}

export const updateCourseService = async (id, updateData, user) => {
    validateObjectId(id)

    await checkCourseAccessAndOwnership(id, user, 'edit')

    const { courseCode, courseName, semester, credits, description } = updateData
    
    if (typeof credits !== 'undefined') {
        const parsedCredits = Number(credits)
        if (isNaN(parsedCredits) || parsedCredits < 1 || parsedCredits > 10) {
            abort(400, 'Số tín chỉ phải là một số hợp lệ từ 1 đến 10')
        }
    }

    if (courseName && courseName.trim().length > 100) {
        abort(400, 'Tên khóa học không được vượt quá 100 ký tự')
    }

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

// 🛡️ MỚI THÊM: Service chuyên biệt để cập nhật Cấu trúc điểm (Luồng riêng)
export const updateGradeConfigService = async (courseId, lecturerId, components) => {
    validateObjectId(courseId)

    const course = await Course.findById(courseId)
    if (!course) abort(404, 'Không tìm thấy khóa học')

    if (course.lecturerId.toString() !== lecturerId.toString()) {
        abort(403, 'Chỉ giảng viên chủ lớp mới được sửa cấu trúc điểm')
    }

    validateGradeComponents(components)

    // Kiểm tra xem đã có ai có điểm chưa
    const existingGrades = await StudentGrade.findOne({ 
        course: courseId, 
        $or: [{ 'componentScores.score': { $ne: null } }, { finalExamScore: { $ne: null } }] 
    })
    if (existingGrades) {
        abort(400, 'Không thể sửa phần trăm điểm vì lớp đã có sinh viên được nhập điểm.')
    }

    course.gradeComponents = components
    await course.save()
    return course
}

export const deleteCourseService = async (id, user) => {
    validateObjectId(id)

    await checkCourseAccessAndOwnership(id, user, 'delete')

    const deletedCourse = await Course.findByIdAndDelete(id)
    
    if (!deletedCourse) {
        abort(404, 'Không tìm thấy khóa học để xóa')
    }
    
    return true
}