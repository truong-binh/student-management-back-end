import mongoose from 'mongoose'

const NotificationSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true,
        },
        type: {
            type: String,
            enum: [
                'ASSIGNMENT_NEW',        // SV: bài tập mới được tạo
                'ASSIGNMENT_DEADLINE',   // SV: bài tập sắp hết hạn
                'STUDENT_FEEDBACK',      // GV: sinh viên vừa gửi phản hồi
                'SUBMISSION_GRADED',     // SV: bài nộp được chấm điểm
                'FEEDBACK_REPLIED',      // SV: GV đã trả lời phản hồi
                'ANNOUNCEMENT_NEW',      // SV: thông báo lớp học mới từ GV
                'MATERIAL_NEW',          // SV: tài liệu mới được upload
                'SYLLABUS_NEW',          // SV: đề cương mới / cập nhật
                'GRADE_UPDATED'          //Thông báo điểm được cập nhật/chấm lại
            ],
            required: true,
        },
        title: {
            type: String,
            required: true,
            trim: true,
        },
        message: {
            type: String,
            required: true,
            trim: true,
        },
        // Metadata để điều hướng phía frontend
        metadata: {
            courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' },
            assignmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Assignment' },
            submissionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Submission' },
        },
        isRead: {
            type: Boolean,
            default: false,
            index: true,
        },
    },
    { timestamps: true }
)

// Index tổng hợp để query nhanh: lấy thông báo của user, mới nhất trước
NotificationSchema.index({ user: 1, createdAt: -1 })
NotificationSchema.index({ user: 1, isRead: 1 })

export default mongoose.model('Notification', NotificationSchema)