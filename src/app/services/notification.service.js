import Notification from '../../models/notification'
import CourseStudent from '../../models/course-student'
import Assignment from '../../models/assignment'
import Course from '../../models/course'
import Submission from '../../models/submission'
import { abort } from '@/utils/helpers'
import mongoose from 'mongoose'

// ─────────────────────────────────────────────
// Helper nội bộ
// ─────────────────────────────────────────────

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

async function notifyOne(userId, { type, title, message, metadata = {} }) {
    await Notification.create({ user: userId, type, title, message, metadata })
}

// Helper dùng chung: lấy tất cả SV của một lớp
async function getStudentIdsByCourse(courseId) {
    const enrollments = await CourseStudent.find({ course: courseId }).lean()
    return enrollments.map((e) => e.student)
}

// ─────────────────────────────────────────────
// Trigger functions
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
    const studentIds = await getStudentIdsByCourse(courseId)

    await notifyMany(studentIds, {
        type: 'ASSIGNMENT_NEW',
        title: `📚 Bài tập mới: ${assignment.title}`,
        message: `Lớp ${courseName} vừa có bài tập mới. Hạn nộp: ${formatDate(assignment.dueDate)}.`,
        metadata: { courseId, assignmentId: assignment._id },
    })
}

/**
 * [Bài tập sắp hết hạn] → thông báo SV chưa nộp
 * Gọi từ: tasks/index.js (cron job)
 */
export async function notifyAssignmentDeadline(assignmentId) {
    const assignment = await Assignment.findById(assignmentId)
        .populate('courseId', 'courseName')
        .lean()
    if (!assignment) return

    const courseId = assignment.courseId._id
    const courseName = assignment.courseId.courseName

    const allStudentIds = (await getStudentIdsByCourse(courseId)).map((id) => id.toString())

    const submitted = await Submission.find({
        assignment: assignmentId,
        status: { $in: ['SUBMITTED', 'LATE', 'GRADED'] },
    }).lean()
    const submittedIds = new Set(submitted.map((s) => s.student.toString()))
    const pendingIds = allStudentIds.filter((id) => !submittedIds.has(id))

    await notifyMany(pendingIds, {
        type: 'ASSIGNMENT_DEADLINE',
        title: `⏰ Sắp hết hạn: ${assignment.title}`,
        message: `Bài tập lớp ${courseName} sẽ hết hạn vào ${formatDate(assignment.dueDate)}. Hãy nộp sớm!`,
        metadata: { courseId, assignmentId: assignment._id },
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

    await notifyOne(assignment.courseId.lecturerId, {
        type: 'STUDENT_FEEDBACK',
        title: '💬 Sinh viên gửi phản hồi',
        message: `${studentName} vừa gửi phản hồi về bài "${assignment.title}" - ${assignment.courseId.courseName}.`,
        metadata: {
            courseId: assignment.courseId._id,
            assignmentId: assignment._id,
            submissionId,
        },
    })
}

/**
 * [GV chấm bài xong] → thông báo SV
 * Gọi từ: submission.service (gradeSubmissionAI)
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

/**
 * [GV đăng thông báo lớp] → thông báo tất cả SV trong lớp
 * Gọi từ: announcement.controller (createAnnouncement)
 */
export async function notifyAnnouncementNew({ courseId, content }) {
    const course = await Course.findById(courseId).lean()
    if (!course) return

    const studentIds = await getStudentIdsByCourse(courseId)

    // Cắt ngắn content nếu quá dài để hiển thị trong thông báo
    const preview = content.length > 80 ? content.slice(0, 80) + '...' : content

    await notifyMany(studentIds, {
        type: 'ANNOUNCEMENT_NEW',
        title: `📢 Thông báo lớp: ${course.courseName}`,
        message: preview,
        metadata: { courseId: course._id },
    })
}

/**
 * [GV upload tài liệu mới] → thông báo tất cả SV trong lớp
 * Gọi từ: material.controller (uploadMaterials)
 */
export async function notifyMaterialNew({ courseId, titles }) {
    const course = await Course.findById(courseId).lean()
    if (!course) return

    const studentIds = await getStudentIdsByCourse(courseId)

    const titleText = titles.length === 1
        ? `"${titles[0]}"`
        : `${titles.length} tài liệu mới`

    await notifyMany(studentIds, {
        type: 'MATERIAL_NEW',
        title: `📎 Tài liệu mới: ${course.courseName}`,
        message: `Giảng viên vừa upload ${titleText} vào lớp ${course.courseName}.`,
        metadata: { courseId: course._id },
    })
}

/**
 * [GV upload/cập nhật đề cương] → thông báo tất cả SV trong lớp
 * Gọi từ: syllabus.controller (uploadSyllabus, updateSyllabus)
 */
export async function notifySyllabusNew({ courseId, isUpdate = false }) {
    const course = await Course.findById(courseId).lean()
    if (!course) return

    const studentIds = await getStudentIdsByCourse(courseId)

    await notifyMany(studentIds, {
        type: 'SYLLABUS_NEW',
        title: `📖 Đề cương lớp: ${course.courseName}`,
        message: isUpdate
            ? `Đề cương lớp ${course.courseName} vừa được cập nhật.`
            : `Đề cương lớp ${course.courseName} vừa được đăng tải.`,
        metadata: { courseId: course._id },
    })
}

/**
 * 🛡️ MỚI THÊM: [GV chấm lại điểm thành phần / cuối kỳ] → thông báo cho SV
 * Gọi từ: grade.service (inputComponentGrade, inputFinalGrade)
 */
export async function notifyGradeUpdated({ studentId, courseId, componentName, oldScore, newScore }) {
    if (oldScore !== null && oldScore !== newScore) {
        const course = await Course.findById(courseId).lean()
        const courseName = course ? course.courseName : 'Khóa học'

        await notifyOne(studentId, {
            type: 'GRADE_UPDATED',
            title: '🔄 Điểm số được cập nhật',
            message: `Điểm [${componentName}] môn ${courseName} của bạn đã được cập nhật từ ${oldScore} thành ${newScore}.`,
            metadata: { courseId }
        })
    }
}

// ─────────────────────────────────────────────
// CRUD cho controller
// ─────────────────────────────────────────────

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

export async function markAsReadService(notificationId, userId) {
    if (!mongoose.Types.ObjectId.isValid(notificationId)) {
        abort(400, 'ID không hợp lệ')
    }

    const notification = await Notification.findOne({ _id: notificationId, user: userId })
    if (!notification) abort(404, 'Không tìm thấy thông báo')

    notification.isRead = true
    await notification.save()
    return notification
}

export async function markAllAsReadService(userId) {
    const result = await Notification.updateMany(
        { user: userId, isRead: false },
        { $set: { isRead: true } }
    )
    return { modifiedCount: result.modifiedCount }
}

export async function deleteNotificationService(notificationId, userId) {
    if (!mongoose.Types.ObjectId.isValid(notificationId)) {
        abort(400, 'ID không hợp lệ')
    }

    const notification = await Notification.findOneAndDelete({ _id: notificationId, user: userId })

    if (!notification) abort(404, 'Không tìm thấy thông báo hoặc bạn không có quyền xóa')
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