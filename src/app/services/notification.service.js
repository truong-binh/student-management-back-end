import Notification from '../../models/notification'
import CourseStudent from '../../models/course-student'
import Assignment from '../../models/assignment'
import Course from '../../models/course'
import { abort } from '@/utils/helpers'

// ─────────────────────────────────────────────
// Helper nội bộ
// ─────────────────────────────────────────────

/**
 * Tạo một thông báo cho nhiều user cùng lúc (bulk insert)
 */
async function notifyMany(userIds, { type, title, message, metadata = {} }) {
    if (!userIds.length) return
    const docs = userIds.map((userId) => ({
        user: userId,
        type,
        title,
        message,
        metadata,
    }))
    await Notification.insertMany(docs, { ordered: false })
}

/**
 * Tạo một thông báo cho một user
 */
async function notifyOne(userId, { type, title, message, metadata = {} }) {
    await Notification.create({ user: userId, type, title, message, metadata })
}

// ─────────────────────────────────────────────
// Trigger functions — gọi từ các service khác
// ─────────────────────────────────────────────

/**
 * [GV tạo bài tập mới] → thông báo tất cả SV trong lớp
 * Gọi từ: assignment.service.createAssignmentService()
 */
export async function notifyAssignmentNew(assignmentId) {
    const assignment = await Assignment.findById(assignmentId)
        .populate('courseId', 'courseName')
        .lean()
    if (!assignment) return

    const courseId = assignment.courseId._id
    const courseName = assignment.courseId.courseName

    // Lấy danh sách sinh viên đang học lớp này
    const enrollments = await CourseStudent.find({ course: courseId }).lean()
    const studentIds = enrollments.map((e) => e.student)

    await notifyMany(studentIds, {
        type: 'ASSIGNMENT_NEW',
        title: `📚 Bài tập mới: ${assignment.title}`,
        message: `Lớp ${courseName} vừa có bài tập mới. Hạn nộp: ${formatDate(assignment.dueDate)}.`,
        metadata: {
            courseId,
            assignmentId: assignment._id,
        },
    })
}

/**
 * [Bài tập sắp hết hạn] → thông báo SV chưa nộp
 * Gọi từ: tasks/index.js (cron job)
 */
export async function notifyAssignmentDeadline(assignmentId) {
    const Submission = (await import('../../models/submission')).default

    const assignment = await Assignment.findById(assignmentId)
        .populate('courseId', 'courseName')
        .lean()
    if (!assignment) return

    const courseId = assignment.courseId._id
    const courseName = assignment.courseId.courseName

    // Lấy SV trong lớp
    const enrollments = await CourseStudent.find({ course: courseId }).lean()
    const allStudentIds = enrollments.map((e) => e.student.toString())

    // Lọc ra những SV đã nộp rồi
    const submitted = await Submission.find({
        assignment: assignmentId,
        status: { $in: ['SUBMITTED', 'LATE', 'GRADED'] },
    }).lean()
    const submittedIds = new Set(submitted.map((s) => s.student.toString()))

    // Chỉ nhắc những SV chưa nộp
    const pendingIds = allStudentIds.filter((id) => !submittedIds.has(id))

    await notifyMany(pendingIds, {
        type: 'ASSIGNMENT_DEADLINE',
        title: `⏰ Sắp hết hạn: ${assignment.title}`,
        message: `Bài tập lớp ${courseName} sẽ hết hạn vào ${formatDate(assignment.dueDate)}. Hãy nộp sớm!`,
        metadata: {
            courseId,
            assignmentId: assignment._id,
        },
    })
}

/**
 * [SV gửi phản hồi bài tập] → thông báo cho GV phụ trách
 * Gọi từ: submission.service (submitFeedback)
 */
export async function notifyStudentFeedback({ submissionId, studentName, assignmentId }) {
    const assignment = await Assignment.findById(assignmentId)
        .populate('courseId', 'courseName lecturerId')
        .lean()
    if (!assignment) return

    const lecturerId = assignment.courseId.lecturerId
    const courseName = assignment.courseId.courseName

    await notifyOne(lecturerId, {
        type: 'STUDENT_FEEDBACK',
        title: '💬 Sinh viên gửi phản hồi',
        message: `${studentName} vừa gửi phản hồi về bài "${assignment.title}" - ${courseName}.`,
        metadata: {
            courseId: assignment.courseId._id,
            assignmentId: assignment._id,
            submissionId,
        },
    })
}

/**
 * [GV chấm bài xong] → thông báo SV
 * Gọi từ: submission.service (gradeSubmission)
 */
export async function notifySubmissionGraded({ submissionId, studentId, assignmentId, score }) {
    const assignment = await Assignment.findById(assignmentId)
        .populate('courseId', 'courseName')
        .lean()
    if (!assignment) return

    await notifyOne(studentId, {
        type: 'SUBMISSION_GRADED',
        title: '✅ Bài tập đã được chấm điểm',
        message: `Bài "${assignment.title}" của bạn đã được chấm. Điểm: ${score}/${assignment.maxScore}.`,
        metadata: {
            courseId: assignment.courseId._id,
            assignmentId: assignment._id,
            submissionId,
        },
    })
}

/**
 * [GV trả lời phản hồi] → thông báo SV
 * Gọi từ: submission.service (replyFeedback)
 */
export async function notifyFeedbackReplied({ submissionId, studentId, assignmentId }) {
    const assignment = await Assignment.findById(assignmentId)
        .populate('courseId', 'courseName')
        .lean()
    if (!assignment) return

    await notifyOne(studentId, {
        type: 'FEEDBACK_REPLIED',
        title: '💬 Giảng viên đã phản hồi',
        message: `Giảng viên vừa trả lời nhận xét của bạn về bài "${assignment.title}".`,
        metadata: {
            courseId: assignment.courseId._id,
            assignmentId: assignment._id,
            submissionId,
        },
    })
}

// ─────────────────────────────────────────────
// CRUD cho controller
// ─────────────────────────────────────────────

/**
 * Lấy danh sách thông báo của user đang đăng nhập
 * Có phân trang và filter theo type/isRead
 */
export async function getNotificationsService(userId, query = {}) {
    const { page = 1, limit = 20, type, isRead } = query

    const filter = { user: userId }
    if (type) filter.type = type
    if (typeof isRead !== 'undefined') filter.isRead = isRead === 'true' || isRead === true

    const skip = (Number(page) - 1) * Number(limit)

    const [notifications, total, unreadCount] = await Promise.all([
        Notification.find(filter)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(Number(limit))
            .lean(),
        Notification.countDocuments(filter),
        Notification.countDocuments({ user: userId, isRead: false }),
    ])

    return {
        notifications,
        unreadCount,
        pagination: {
            page: Number(page),
            limit: Number(limit),
            total,
            totalPages: Math.ceil(total / Number(limit)),
        },
    }
}

/**
 * Đánh dấu một thông báo là đã đọc
 */
export async function markAsReadService(notificationId, userId) {
    const notification = await Notification.findOne({
        _id: notificationId,
        user: userId,
    })

    if (!notification) {
        abort(404, 'Không tìm thấy thông báo')
    }

    notification.isRead = true
    await notification.save()

    return notification
}

/**
 * Đánh dấu TẤT CẢ thông báo của user là đã đọc
 */
export async function markAllAsReadService(userId) {
    const result = await Notification.updateMany(
        { user: userId, isRead: false },
        { $set: { isRead: true } }
    )
    return { modifiedCount: result.modifiedCount }
}

/**
 * Xóa một thông báo (chỉ owner mới xóa được)
 */
export async function deleteNotificationService(notificationId, userId) {
    const notification = await Notification.findOneAndDelete({
        _id: notificationId,
        user: userId,
    })

    if (!notification) {
        abort(404, 'Không tìm thấy thông báo hoặc bạn không có quyền xóa')
    }

    return { deleted: true }
}

// ─────────────────────────────────────────────
// Utility
// ─────────────────────────────────────────────

function formatDate(date) {
    const d = new Date(date)
    const pad = (n) => n.toString().padStart(2, '0')
    return `${pad(d.getHours())}:${pad(d.getMinutes())} ${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`
}