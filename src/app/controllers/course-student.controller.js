import {
    addStudentToCourseService,
    removeStudentFromCourseService,
    getCourseStudentsService,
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
    const { studentId } = req.body

    if (!studentId) {
        return res.status(400).json({
            success: false,
            message: 'Vui lòng cung cấp ID sinh viên'
        })
    }

    const result = await addStudentToCourseService(courseId, studentId)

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

    await removeStudentFromCourseService(courseId, studentId)

    return res.status(200).json({
        status: 200,
        success: true,
        message: 'Xóa sinh viên khỏi lớp thành công'
    })
}

/**
 * Lấy danh sách sinh viên của lớp học phần
 * GET /courses/:courseId/students
 */
export const getCourseStudents = async (req, res) => {
    const { courseId } = req.params

    const result = await getCourseStudentsService(courseId, req.query)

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
    const { studentIds } = req.body

    const result = await importStudentsService(courseId, studentIds)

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
        const result = await importStudentsFromExcelService(courseId, req.file.buffer)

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
