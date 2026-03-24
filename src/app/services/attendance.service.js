/**
 * attendance.service.js
 *
 * Cấu trúc file Excel điểm danh mẫu:
 *   Row 1: Tiêu đề (bỏ qua)
 *   Row 2: Tên lớp (bỏ qua)
 *   Row 3: Dòng trống (bỏ qua)
 *   Row 4: Header — STT | Mã người học | Họ đệm | Tên | Ngày sinh | Lớp hành chính | ... | [col11+] ngày buổi học
 *   Row 5: Giờ học (bỏ qua)
 *   Row 6+: Dữ liệu sinh viên
 *
 * Mã điểm danh trong file Excel:
 *   CM  → PRESENT  (Có mặt)
 *   P   → EXCUSED  (Vắng có phép)
 *   KP  → ABSENT   (Vắng không phép)
 *   MS  → LATE     (Đến muộn/Về sớm)
 *   null/CDD → bỏ qua (chưa điểm danh)
 */

import xlsx from 'xlsx'
import mongoose from 'mongoose'
import Attendance from '@/models/attendance'
import Course from '@/models/course'
import CourseStudent from '@/models/course-student'
import User from '@/models/user'
import { abort } from '@/utils/helpers'

// ─── CONSTANTS ──────────────────────────────────────────────────────────────

// Cột bắt đầu chứa ngày học (0-indexed: col 10 = index 10)
const SESSION_START_COL = 10

// Map mã Excel → enum Attendance.status
const STATUS_MAP = {
    'CM':  'PRESENT',
    'P':   'EXCUSED',
    'KP':  'ABSENT',
    'MS':  'LATE',
}

// ─── HELPERS ────────────────────────────────────────────────────────────────

const validateObjectId = (id, msg = 'Định dạng ID không hợp lệ') => {
    if (!mongoose.Types.ObjectId.isValid(id)) abort(400, msg)
}

/**
 * Parse buffer Excel → mảng rows (mảng mảng giá trị)
 */
function parseExcelBuffer(buffer) {
    const workbook = xlsx.read(buffer, { type: 'buffer', cellDates: true })
    const sheet = workbook.Sheets[workbook.SheetNames[0]]
    return xlsx.utils.sheet_to_json(sheet, { header: 1, defval: null })
}

/**
 * Từ header row (row index 3, 0-based) lấy ra danh sách ngày theo cột.
 * Trả về: [{ colIndex, dateStr, weekNumber }]
 * weekNumber được tính theo thứ tự xuất hiện (buổi 1 = tuần 1, buổi 2 = tuần 2...)
 */
function extractSessionColumns(rows) {
    const headerRow = rows[3]  // row 4 (0-indexed = 3)
    if (!headerRow) return []

    const sessions = []
    for (let col = SESSION_START_COL; col < headerRow.length; col++) {
        const dateVal = headerRow[col]
        if (dateVal) {
            sessions.push({
                colIndex: col,
                dateStr: String(dateVal),
                weekNumber: sessions.length + 1   // tuần tăng dần theo thứ tự cột
            })
        }
    }
    return sessions
}

/**
 * Parse dữ liệu sinh viên từ các hàng (bắt đầu từ row index 5)
 */
function extractStudentRows(rows) {
    // row 0-2: tiêu đề/lớp/trống | row 3: header | row 4: giờ học | row 5+: sinh viên
    const dataRows = rows.slice(5)
    return dataRows.filter(row => row[1]) // lọc dòng có mã sinh viên
}

// ─── SERVICE 1: Import điểm danh từ Excel ───────────────────────────────────

/**
 * @param {string} courseId
 * @param {string} lecturerId
 * @param {Buffer} buffer - File Excel buffer
 * @returns {{ total, created, updated, errors[] }}
 */
export const importAttendanceService = async (courseId, lecturerId, buffer) => {
    validateObjectId(courseId, 'ID Khóa học không hợp lệ')

    // 1. Kiểm tra khóa học tồn tại và giảng viên là chủ lớp
    const course = await Course.findById(courseId).lean()
    if (!course) abort(404, 'Không tìm thấy khóa học')

    if (course.lecturerId.toString() !== lecturerId.toString()) {
        abort(403, 'Chỉ giảng viên tạo khóa học mới có quyền import điểm danh')
    }

    // 2. Parse Excel
    let rows
    try {
        rows = parseExcelBuffer(buffer)
    } catch (e) {
        abort(400, 'File Excel không hợp lệ hoặc bị lỗi: ' + e.message)
    }

    const sessions = extractSessionColumns(rows)
    if (sessions.length === 0) {
        abort(400, 'Không tìm thấy cột ngày học trong file Excel')
    }

    const studentRows = extractStudentRows(rows)
    if (studentRows.length === 0) {
        abort(400, 'File Excel không chứa dữ liệu sinh viên')
    }

    // 3. Lấy danh sách sinh viên hợp lệ trong lớp (theo userCode)
    const enrollments = await CourseStudent.find({ course: courseId })
        .populate('student', 'userCode _id')
        .lean()

    const userCodeToStudentId = {}
    for (const en of enrollments) {
        if (en.student?.userCode) {
            userCodeToStudentId[en.student.userCode] = en.student._id
        }
    }

    // 4. Duyệt từng sinh viên × từng buổi
    const report = { total: 0, created: 0, updated: 0, errors: [] }

    for (const row of studentRows) {
        const userCode = String(row[1] || '').trim()
        if (!userCode) continue

        const studentId = userCodeToStudentId[userCode]
        if (!studentId) {
            report.errors.push(`Mã SV "${userCode}" không thuộc lớp học phần này — bỏ qua`)
            continue
        }

        for (const session of sessions) {
            const rawStatus = row[session.colIndex]
            if (rawStatus === null || rawStatus === null) continue

            const statusStr = String(rawStatus).trim().toUpperCase()
            if (statusStr === 'CDD' || statusStr === '') continue  // chưa điểm danh

            const mappedStatus = STATUS_MAP[statusStr]
            if (!mappedStatus) {
                report.errors.push(
                    `Mã SV "${userCode}" tuần ${session.weekNumber}: mã trạng thái "${rawStatus}" không hợp lệ — bỏ qua`
                )
                continue
            }

            report.total++

            try {
                const result = await Attendance.findOneAndUpdate(
                    {
                        course: courseId,
                        student: studentId,
                        weekNumber: session.weekNumber
                    },
                    {
                        status: mappedStatus,
                        sessionDate: null,  // không có ngày cụ thể trong Excel này
                        recordedAt: new Date()
                    },
                    { upsert: true, new: true, rawResult: true }
                )

                if (result.lastErrorObject?.updatedExisting) {
                    report.updated++
                } else {
                    report.created++
                }
            } catch (err) {
                report.errors.push(
                    `Mã SV "${userCode}" tuần ${session.weekNumber}: lỗi lưu DB — ${err.message}`
                )
            }
        }
    }

    return report
}

// ─── SERVICE 2: GV / SV xem điểm danh theo lớp ─────────────────────────────

/**
 * @param {string} courseId
 * @param {string|number|undefined} weekNumber - query param (optional)
 * @param {object} user - req.user { id, role }
 */
export const getAttendanceByCourseService = async (courseId, weekNumber, user) => {
    validateObjectId(courseId, 'ID Khóa học không hợp lệ')

    const userId = user.id || user._id
    const role = user.role?.toUpperCase()

    // Kiểm tra quyền truy cập theo role
    if (role === 'LECTURER') {
        const course = await Course.findById(courseId).lean()
        if (!course) abort(404, 'Không tìm thấy khóa học')
        if (course.lecturerId.toString() !== userId.toString()) {
            abort(403, 'Bạn không phải giảng viên của khóa học này')
        }
    } else if (role === 'STUDENT') {
        const isEnrolled = await CourseStudent.exists({ course: courseId, student: userId })
        if (!isEnrolled) abort(403, 'Bạn chưa được thêm vào lớp học này')
    } else {
        abort(403, 'Vai trò không hợp lệ')
    }

    // Xây dựng query
    const filter = { course: courseId }
    if (weekNumber) {
        const week = parseInt(weekNumber, 10)
        if (isNaN(week) || week < 1 || week > 20) {
            abort(400, 'weekNumber phải là số nguyên từ 1 đến 20')
        }
        filter.weekNumber = week
    }

    const records = await Attendance.find(filter)
        .populate('student', 'userCode fullName className email')
        .sort({ weekNumber: 1, 'student.userCode': 1 })
        .lean()

    return records
}

// ─── SERVICE 3: SV xem điểm danh của bản thân ───────────────────────────────

/**
 * @param {string} courseId
 * @param {string} studentId
 */
export const getMyAttendanceService = async (courseId, studentId) => {
    validateObjectId(courseId, 'ID Khóa học không hợp lệ')
    validateObjectId(studentId, 'ID Sinh viên không hợp lệ')

    // Kiểm tra sinh viên có thuộc lớp không
    const isEnrolled = await CourseStudent.exists({ course: courseId, student: studentId })
    if (!isEnrolled) abort(403, 'Bạn chưa được thêm vào lớp học này')

    const records = await Attendance.find({ course: courseId, student: studentId })
        .sort({ weekNumber: 1 })
        .lean()

    // Tính thống kê nhanh
    const summary = {
        total: records.length,
        present: records.filter(r => r.status === 'PRESENT').length,
        excused: records.filter(r => r.status === 'EXCUSED').length,
        absent:  records.filter(r => r.status === 'ABSENT').length,
        late:    records.filter(r => r.status === 'LATE').length,
    }

    return { summary, records }
}