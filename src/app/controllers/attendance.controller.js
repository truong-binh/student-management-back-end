import {
    importAttendanceService,
    getAttendanceByCourseService,
    getMyAttendanceService
} from '../services/attendance.service'

const EXCEL_MIMES = [
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-excel',
]

/**
 * POST /api/attendance/:courseId/import
 * Chỉ LECTURER — upload file Excel điểm danh
 */
export const importAttendance = async (req, res) => {
    const role = req.user?.role?.toUpperCase()
    if (role !== 'LECTURER') {
        return res.status(403).json({
            success: false,
            message: 'Chỉ giảng viên mới có quyền import điểm danh'
        })
    }

    if (!req.file) {
        return res.status(400).json({
            success: false,
            message: 'Vui lòng tải lên file Excel điểm danh'
        })
    }

    if (!EXCEL_MIMES.includes(req.file.mimetype)) {
        return res.status(400).json({
            success: false,
            message: 'Chỉ chấp nhận file Excel (.xlsx, .xls)'
        })
    }

    const { courseId } = req.params
    const lecturerId = req.user.id || req.user._id

    const result = await importAttendanceService(courseId, lecturerId, req.file.buffer)

    return res.status(200).json({
        status: 200,
        success: true,
        message: `Import hoàn tất: ${result.created} mới, ${result.updated} cập nhật, ${result.errors.length} lỗi`,
        data: result
    })
}

/**
 * GET /api/attendance/:courseId?week=N
 * LECTURER (chủ lớp) hoặc STUDENT (thuộc lớp)
 */
export const getAttendanceByCourse = async (req, res) => {
    const { courseId } = req.params
    const { week } = req.query

    const result = await getAttendanceByCourseService(courseId, week, req.user)

    return res.status(200).json({
        status: 200,
        success: true,
        message: 'Lấy danh sách điểm danh thành công',
        data: result
    })
}

/**
 * GET /api/attendance/:courseId/me
 * Chỉ STUDENT — xem lịch sử điểm danh của bản thân trong lớp
 */
export const getMyAttendance = async (req, res) => {
    const role = req.user?.role?.toUpperCase()
    if (role !== 'STUDENT') {
        return res.status(403).json({
            success: false,
            message: 'Chỉ sinh viên mới có quyền xem điểm danh cá nhân'
        })
    }

    const { courseId } = req.params
    const studentId = req.user.id || req.user._id

    const result = await getMyAttendanceService(courseId, studentId)

    return res.status(200).json({
        status: 200,
        success: true,
        message: 'Lấy điểm danh cá nhân thành công',
        data: result
    })
}