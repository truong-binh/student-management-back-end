import {
    addStudentToCourseService,
    removeStudentFromCourseService,
    getCourseStudentsService,
    importStudentsService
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
