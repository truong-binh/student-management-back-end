import mongoose from 'mongoose'
import CourseStudent from '@/models/course-student'
import Course from '@/models/course'
import User from '@/models/user'
import { abort, splitFullName } from '@/utils/helpers'
import { readExcelFile, validateExcelData, parseExcelData, createExcelFile } from '@/utils/helpers/excel.helper'

// ==========================================
// VALIDATION UTILITIES
// ==========================================

const validateObjectId = (id) => {
    if (!mongoose.Types.ObjectId.isValid(id)) {
        abort(400, 'Định dạng ID khóa học không hợp lệ')
    }
}

const validateStudentObjectId = (id) => {
    if (!mongoose.Types.ObjectId.isValid(id)) {
        abort(400, 'Định dạng ID sinh viên không hợp lệ')
    }
}

// ==========================================
// STUDENT MANAGEMENT SERVICES
// ==========================================

/**
 * Thêm sinh viên vào lớp học phần
 * @param {string} courseId - ID khóa học
 * @param {string} studentId - ID sinh viên
 * @param {string} lecturerId - ID giảng viên (lấy từ token)
 * @returns {Object} Thông tin sinh viên đã thêm
 */
export const addStudentToCourseService = async (courseId, studentId, lecturerId) => {
    validateObjectId(courseId)
    validateStudentObjectId(studentId)

    // 1. Kiểm tra khóa học tồn tại
    const course = await Course.findById(courseId).lean()
    if (!course) {
        abort(404, 'Không tìm thấy khóa học')
    }

    // 2. Kiểm tra giảng viên của lớp (nếu có lecturerId trong course)
    if (course.lecturerId && course.lecturerId.toString() !== lecturerId) {
        abort(403, 'Bạn không phải giảng viên của lớp này')
    }

    // 3. Kiểm tra sinh viên tồn tại
    const student = await User.findById(studentId).lean()
    if (!student) {
        abort(404, 'Không tìm thấy sinh viên')
    }

    // 4. Kiểm tra sinh viên đã tồn tại trong lớp
    const existingEnrollment = await CourseStudent.findOne({
        course: courseId,
        student: studentId
    }).lean()

    if (existingEnrollment) {
        abort(409, 'Sinh viên đã được thêm vào lớp học phần này')
    }

    // 5. Thêm sinh viên vào lớp
    const courseStudent = await CourseStudent.create({
        course: courseId,
        student: studentId,
        joinedAt: new Date()
    })

    // 6. Populate thông tin sinh viên và convert to plain object
    await courseStudent.populate('student', 'userCode email fullName className birthDate')
    const result = courseStudent.toObject()

    return result
}

/**
 * Xóa sinh viên khỏi lớp học phần
 * @param {string} courseId - ID khóa học
 * @param {string} studentId - ID sinh viên
 * @param {string} lecturerId - ID giảng viên (lấy từ token)
 * @returns {boolean} Trả về true nếu xóa thành công
 */
export const removeStudentFromCourseService = async (courseId, studentId, lecturerId) => {
    validateObjectId(courseId)
    validateStudentObjectId(studentId)

    // 1. Kiểm tra khóa học tồn tại
    const course = await Course.findById(courseId).lean()
    if (!course) {
        abort(404, 'Không tìm thấy khóa học')
    }

    // 2. Kiểm tra giảng viên của lớp (nếu có lecturerId trong course)
    if (course.lecturerId && course.lecturerId.toString() !== lecturerId) {
        abort(403, 'Bạn không phải giảng viên của lớp này')
    }

    // 3. Xóa sinh viên khỏi lớp
    const result = await CourseStudent.findOneAndDelete({
        course: courseId,
        student: studentId
    })

    if (!result) {
        abort(404, 'Sinh viên không thuộc lớp học phần này')
    }

    return true
}

/**
 * Lấy danh sách sinh viên của lớp học phần
 * @param {string} courseId - ID khóa học
 * @param {string} userId - ID người dùng hiện tại (lấy từ token)
 * @param {string} userRole - Role người dùng (LECTURER, STUDENT)
 * @param {Object} query - Tham số tìm kiếm (page, limit, search)
 * @returns {Object} Danh sách sinh viên với pagination
 */
export const getCourseStudentsService = async (courseId, userId, userRole, query = {}) => {
    validateObjectId(courseId)

    const { page = 1, limit = 10, search } = query

    // 1. Kiểm tra khóa học tồn tại
    const course = await Course.findById(courseId).lean()
    if (!course) {
        abort(404, 'Không tìm thấy khóa học')
    }

    // 2. Kiểm tra quyền xem danh sách sinh viên
    const isLecturer = userRole?.toUpperCase() === 'LECTURER'
    const isStudent = userRole?.toUpperCase() === 'STUDENT'

    if (isLecturer) {
        // Giảng viên chỉ xem được danh sách lớp của mình
        if (course.lecturerId && course.lecturerId.toString() !== userId) {
            abort(403, 'Bạn không phải giảng viên của lớp này')
        }
    } else if (isStudent) {
        // Sinh viên chỉ xem được danh sách lớp mà họ đã đăng ký
        const isEnrolled = await CourseStudent.findOne({
            course: courseId,
            student: userId
        }).lean()

        if (!isEnrolled) {
            abort(403, 'Bạn không thuộc lớp học phần này')
        }
    } else {
        // Role khác không được phép xem
        abort(403, 'Bạn không có quyền xem danh sách sinh viên')
    }

    // 3. Parse phân trang
    const pageNumber = Math.max(1, parseInt(page, 10) || 1)
    const limitNumber = Math.max(1, parseInt(limit, 10) || 10)
    const skip = (pageNumber - 1) * limitNumber

    // 2. Xây dựng filter tìm kiếm
    const filter = { course: courseId }

    // 3. Đếm tổng số sinh viên
    const totalStudents = await CourseStudent.countDocuments(filter)

    // 4. Lấy dữ liệu sinh viên với populate
    const query_builder = CourseStudent.find(filter)
        .populate('student', 'userCode email fullName className birthDate status')
        .sort({ joinedAt: -1 })
        .skip(skip)
        .limit(limitNumber)
        .lean()

    // 5. Nếu có search, lọc thêm theo tên hoặc userCode
    const students = await query_builder

    let filteredStudents = students
    if (search) {
        const searchLower = search.trim().toLowerCase()
        filteredStudents = students.filter(item => {
            const userData = item.student
            return (
                userData.userCode?.toLowerCase().includes(searchLower) ||
                userData.fullName?.toLowerCase().includes(searchLower) ||
                userData.email?.toLowerCase().includes(searchLower)
            )
        })
    }

    return {
        items: filteredStudents,
        pagination: {
            totalItems: totalStudents,
            currentPage: pageNumber,
            itemsPerPage: limitNumber,
            totalPages: Math.ceil(totalStudents / limitNumber)
        }
    }
}

/**
 * Import danh sách sinh viên từ file hoặc request body
 * @param {string} courseId - ID khóa học
 * @param {Array} studentIds - Mảng ID sinh viên
 * @returns {Object} Kết quả import (thành công, thất bại)
 */
export const importStudentsService = async (courseId, studentIds) => {
    validateObjectId(courseId)

    // 1. Kiểm tra khóa học tồn tại
    const course = await Course.findById(courseId).lean()
    if (!course) {
        abort(404, 'Không tìm thấy khóa học')
    }

    // 2. Kiểm tra mảng studentIds hợp lệ
    if (!Array.isArray(studentIds) || studentIds.length === 0) {
        abort(400, 'Danh sách sinh viên phải là một mảng không rỗng')
    }

    // 3. Xác thực tất cả ID trước khi xử lý
    const invalidIds = studentIds.filter(id => !mongoose.Types.ObjectId.isValid(id))
    if (invalidIds.length > 0) {
        abort(400, `Các ID sinh viên không hợp lệ: ${invalidIds.join(', ')}`)
    }

    // 4. Kiểm tra tất cả sinh viên tồn tại
    const students = await User.find({
        _id: { $in: studentIds }
    }).lean()

    if (students.length !== studentIds.length) {
        abort(400, 'Một số sinh viên không tồn tại trong hệ thống')
    }

    // 5. Lấy danh sách sinh viên đã có trong lớp
    const existingEnrollments = await CourseStudent.find({
        course: courseId,
        student: { $in: studentIds }
    }).lean()

    const existingStudentIds = existingEnrollments.map(e => e.student.toString())
    const newStudentIds = studentIds.filter(id => !existingStudentIds.includes(id.toString()))

    // 6. Thêm sinh viên mới vào lớp
    let importedCount = 0
    const skippedCount = existingStudentIds.length
    const errors = []

    if (newStudentIds.length > 0) {
        try {
            const enrollments = newStudentIds.map(studentId => ({
                course: courseId,
                student: studentId,
                joinedAt: new Date()
            }))

            await CourseStudent.insertMany(enrollments)
            importedCount = newStudentIds.length
        } catch (error) {
            errors.push(`Lỗi khi thêm sinh viên: ${error.message}`)
        }
    }

    return {
        success: true,
        totalRequested: studentIds.length,
        importedCount,
        skippedCount,
        errors
    }
}

// ==========================================
// EXCEL IMPORT/EXPORT SERVICES
// ==========================================

/**
 * Import sinh viên từ file Excel
 * Hỗ trợ cột: Mã người học, Họ đệm, Tên, Ngày sinh, Lớp hành chính
 * @param {string} courseId - ID khóa học
 * @param {Buffer} fileBuffer - Buffer của file Excel
 * @returns {Object} Kết quả import
 */
export const importStudentsFromExcelService = async (courseId, fileBuffer) => {
    validateObjectId(courseId)

    // 1. Kiểm tra khóa học tồn tại
    const course = await Course.findById(courseId).lean()
    if (!course) {
        abort(404, 'Không tìm thấy khóa học')
    }

    // 2. Đọc dữ liệu từ Excel
    let excelData
    try {
        excelData = readExcelFile(fileBuffer)
    } catch (error) {
        abort(400, error.message)
    }

    // 3. Validate dữ liệu (cần có cột: Mã người học)
    const validation = validateExcelData(excelData, ['Mã người học'])
    if (!validation.valid) {
        abort(400, `Dữ liệu Excel không hợp lệ: ${validation.errors.join(', ')}`)
    }

    // 4. Tìm sinh viên dựa vào userCode (cột Mã người học)
    const userCodes = excelData.map(row => {
        const code = row['Mã người học'] || row.userCode
        return code?.toString().trim().toUpperCase()
    }).filter(Boolean)
    
    const students = await User.find({
        userCode: { $in: userCodes }
    }).lean()

    const studentMap = {}
    students.forEach(student => {
        studentMap[student.userCode] = student._id
    })

    // 5. Lọc sinh viên có tồn tại
    const validStudentIds = []
    const notFoundUsers = []

    excelData.forEach((row, index) => {
        const userCode = (row['Mã người học'] || row.userCode)?.toString().trim().toUpperCase()
        if (studentMap[userCode]) {
            validStudentIds.push(studentMap[userCode])
        } else {
            notFoundUsers.push(`Dòng ${index + 2}: ${userCode}`)
        }
    })

    if (validStudentIds.length === 0) {
        abort(400, `Không tìm thấy sinh viên nào: ${notFoundUsers.join(', ')}`)
    }

    // 6. Lấy danh sách sinh viên đã có trong lớp
    const existingEnrollments = await CourseStudent.find({
        course: courseId,
        student: { $in: validStudentIds }
    }).lean()

    const existingStudentIds = existingEnrollments.map(e => e.student.toString())
    const newStudentIds = validStudentIds.filter(id => !existingStudentIds.includes(id.toString()))

    // 7. Thêm sinh viên mới vào lớp
    let importedCount = 0
    const skippedCount = existingStudentIds.length
    const errors = []

    if (newStudentIds.length > 0) {
        try {
            const enrollments = newStudentIds.map(studentId => ({
                course: courseId,
                student: studentId,
                joinedAt: new Date()
            }))

            await CourseStudent.insertMany(enrollments)
            importedCount = newStudentIds.length
        } catch (error) {
            errors.push(`Lỗi khi thêm sinh viên: ${error.message}`)
        }
    }

    return {
        success: true,
        totalInFile: excelData.length,
        totalFound: validStudentIds.length,
        importedCount,
        skippedCount,
        notFoundUsers,
        errors
    }
}

/**
 * Export danh sách sinh viên thành file Excel
 * @param {string} courseId - ID khóa học
 * @returns {Promise<Buffer>} Buffer của file Excel
 */
export const exportStudentsToExcelService = async (courseId) => {
    validateObjectId(courseId)

    // 1. Kiểm tra khóa học tồn tại
    const course = await Course.findById(courseId).lean()
    if (!course) {
        abort(404, 'Không tìm thấy khóa học')
    }
    

    // 2. Lấy danh sách sinh viên
    const enrollments = await CourseStudent.find({ course: courseId })
        .populate('student', 'userCode email fullName className birthDate status')
        .lean()

    if (enrollments.length === 0) {
        abort(404, 'Lớp học phần này chưa có sinh viên')
    }

    // 3. Chuyển đổi dữ liệu thành định dạng export
    const exportData = enrollments.map((enrollment, index) => {
        const { firstName, lastName } = splitFullName(enrollment.student.fullName)
        return {
            'STT': index + 1,
            'Mã người học': enrollment.student.userCode,
            'Họ đệm': lastName,
            'Tên': firstName,
            'Ngày sinh': enrollment.student.birthDate ? new Date(enrollment.student.birthDate).toLocaleDateString('vi-VN') : '',
            'Lớp hành chính': enrollment.student.className || ''
        }
    })

    // 4. Tạo file Excel
    const columns = [
        { header: 'STT', key: 'STT', width: 8 },
        { header: 'Mã người học', key: 'Mã người học', width: 18 },
        { header: 'Họ đệm', key: 'Họ đệm', width: 20 },
        { header: 'Tên', key: 'Tên', width: 15 },
        { header: 'Ngày sinh', key: 'Ngày sinh', width: 15 },
        { header: 'Lớp hành chính', key: 'Lớp hành chính', width: 18 }
    ]

    const buffer = await createExcelFile(exportData, `students_${courseId}`, columns)

    return buffer
}

/**
 * Lấy danh sách sinh viên của lớp học phần có phân trang
 * @param {string} courseId - ID khóa học
 * @param {string} userId - ID người dùng hiện tại (lấy từ token)
 * @param {string} userRole - Role người dùng (LECTURER, STUDENT)
 * @param {Object} options - Tùy chọn phân trang { page: 1, limit: 10, search: '', sortBy: 'userCode', sortOrder: 'asc' }
 * @returns {Object} { data: [...], pagination: { page, limit, total, totalPages } }
 */
export const getStudentsByCourseService = async (courseId, userId, userRole, options = {}) => {
    validateObjectId(courseId)

    // 1. Kiểm tra khóa học tồn tại
    const course = await Course.findById(courseId).lean()
    if (!course) {
        abort(404, 'Không tìm thấy khóa học')
    }

    // 2. Kiểm tra quyền xem danh sách sinh viên
    const isLecturer = userRole?.toUpperCase() === 'LECTURER'
    const isStudent = userRole?.toUpperCase() === 'STUDENT'

    if (isLecturer) {
        // Giảng viên chỉ xem được danh sách lớp của mình
        if (course.lecturerId && course.lecturerId.toString() !== userId) {
            abort(403, 'Bạn không phải giảng viên của lớp này')
        }
    } else if (isStudent) {
        // Sinh viên chỉ xem được danh sách lớp mà họ đã đăng ký
        const isEnrolled = await CourseStudent.findOne({
            course: courseId,
            student: userId
        }).lean()

        if (!isEnrolled) {
            abort(403, 'Bạn không thuộc lớp học phần này')
        }
    } else {
        // Role khác không được phép xem
        abort(403, 'Bạn không có quyền xem danh sách sinh viên')
    }

    // 3. Parse phân trang
    const page = Math.max(1, parseInt(options.page) || 1)
    const limit = Math.max(1, Math.min(100, parseInt(options.limit) || 10))
    const skip = (page - 1) * limit
    const search = (options.search || '').trim()
    const sortBy = options.sortBy || 'userCode'
    const sortOrder = (options.sortOrder || 'asc').toLowerCase() === 'desc' ? -1 : 1

    // 4. Xây dựng query tìm kiếm
    const query = { course: courseId }

    // 5. Nếu có search, tìm kiếm theo userCode, email, fullName
    if (search) {
        const searchRegex = new RegExp(search, 'i')
        const matchingUsers = await User.find({
            $or: [
                { userCode: searchRegex },
                { email: searchRegex },
                { fullName: searchRegex }
            ]
        }).select('_id').lean()

        if (matchingUsers.length === 0) {
            return {
                data: [],
                pagination: {
                    page,
                    limit,
                    total: 0,
                    totalPages: 0
                }
            }
        }

        query.student = { $in: matchingUsers.map(u => u._id) }
    }

    // 5. Lấy tổng số sinh viên
    const total = await CourseStudent.countDocuments(query)
    const totalPages = Math.ceil(total / limit)

    // 6. Lấy danh sách sinh viên với phân trang
    const enrollments = await CourseStudent.find(query)
        .populate('student', 'userCode email fullName className birthDate status')
        .sort({ [`student.${sortBy}`]: sortOrder })
        .skip(skip)
        .limit(limit)
        .lean()

    // 7. Format kết quả
    const data = enrollments.map(enrollment => ({
        id: enrollment._id,
        courseId: enrollment.course,
        student: enrollment.student,
        joinedAt: enrollment.joinedAt
    }))

    return {
        data,
        pagination: {
            page,
            limit,
            total,
            totalPages
        }
    }
}
