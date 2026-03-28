import {
    addStudentToCourseService,
    removeStudentFromCourseService,
    getCourseStudentsService,
    getStudentsByCourseService,
    importStudentsService,
    importStudentsFromExcelService,
    exportStudentsToExcelService
} from '../services/course-student.service'

// Hàm tự động check quyền LECTURER
const checkLecturerRole = (req, res) => {
    const role = req.user?.role?.toUpperCase()
    if (role !== 'LECTURER') {
        res.status(403).json({
            success: false,
            message: 'Bạn không có quyền thực hiện thao tác này'
        })
        return false
    }
    return true
}

/**
 * Thêm một sinh viên vào lớp học phần
 * POST /courses/:courseId/students
 */
export const addStudentToCourse = async (req, res) => {
    if (!checkLecturerRole(req, res)) return

    const { courseId } = req.params
    const { userCode } = req.body
    const lecturerId = req.user?.id

    if (!userCode) {
        return res.status(400).json({
            success: false,
            message: 'Vui lòng cung cấp mã sinh viên (userCode)'
        })
    }

    const result = await addStudentToCourseService(courseId, userCode, lecturerId)

    return res.status(201).json({
        status: 201,
        success: true,
        message: 'Thêm sinh viên vào lớp thành công',
        data: result
    })
}

/**
 * Xóa một sinh viên khỏi lớp học phần
 * DELETE /courses/:courseId/students/:studentId
 */
export const removeStudentFromCourse = async (req, res) => {
    if (!checkLecturerRole(req, res)) return

    const { courseId, studentId } = req.params
    const lecturerId = req.user?.id

    await removeStudentFromCourseService(courseId, studentId, lecturerId)

    return res.status(200).json({
        status: 200,
        success: true,
        message: 'Xóa sinh viên khỏi lớp thành công'
    })
}

/**
 * Lấy danh sách sinh viên của lớp học phần (có phân trang)
 * GET /courses/:courseId/students?page=1&limit=10&search=...&sortBy=userCode&sortOrder=asc
 */
export const getCourseStudents = async (req, res) => {
    const { courseId } = req.params
    const userId = req.user?.id
    const userRole = req.user?.role

    // Kiểm tra nếu có query params phân trang, dùng service có phân trang
    if (req.query.page || req.query.limit || req.query.search) {
        const result = await getStudentsByCourseService(courseId, userId, userRole, {
            page: req.query.page,
            limit: req.query.limit,
            search: req.query.search,
            sortBy: req.query.sortBy,
            sortOrder: req.query.sortOrder
        })

        return res.status(200).json({
            status: 200,
            success: true,
            message: 'Lấy danh sách sinh viên thành công',
            data: result.data,
            pagination: result.pagination
        })
    }

    // Nếu không có query params, lấy toàn bộ danh sách (không phân trang)
    const result = await getCourseStudentsService(courseId, userId, userRole, req.query)

    return res.status(200).json({
        status: 200,
        success: true,
        message: 'Lấy danh sách sinh viên thành công',
        data: result
    })
}

/**
 * Import danh sách sinh viên vào lớp học phần
 * POST /courses/:courseId/import-students
 */
export const importStudents = async (req, res) => {
    if (!checkLecturerRole(req, res)) return

    const { courseId } = req.params
    const { userCodes } = req.body
    const lecturerId = req.user?.id

    const result = await importStudentsService(courseId, userCodes, lecturerId)

    return res.status(200).json({
        status: 200,
        success: true,
        message: 'Import danh sách sinh viên thành công',
        data: result
    })
}

/**
 * Import sinh viên từ file Excel
 * POST /courses/:courseId/import-students-excel
 */
export const importStudentsFromExcel = async (req, res) => {
    if (!checkLecturerRole(req, res)) return

    const { courseId } = req.params

    // Kiểm tra file đã upload
    if (!req.file) {
        return res.status(400).json({
            success: false,
            message: 'Vui lòng tải lên file Excel'
        })
    }

    // Kiểm tra định dạng file
    const allowedMimes = [
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'application/vnd.ms-excel'
    ]

    if (!allowedMimes.includes(req.file.mimetype)) {
        return res.status(400).json({
            success: false,
            message: 'Chỉ chấp nhận file Excel (.xlsx, .xls)'
        })
    }

    try {
        const lecturerId = req.user?.id
        const result = await importStudentsFromExcelService(courseId, req.file.buffer, lecturerId)

        return res.status(200).json({
            status: 200,
            success: true,
            message: 'Import sinh viên từ Excel thành công',
            data: result
        })
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        })
    }
}

/**
 * Export danh sách sinh viên thành file Excel
 * GET /courses/:courseId/export-students
 */
export const exportStudents = async (req, res) => {
    const { courseId } = req.params

    try {
        const buffer = await exportStudentsToExcelService(courseId)

        // Set response headers để download file
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
        res.setHeader('Content-Disposition', `attachment; filename="students_${courseId}.xlsx"`)

        return res.send(buffer)
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        })
    }
}
