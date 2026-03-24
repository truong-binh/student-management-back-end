import mongoose from 'mongoose'

const AttendanceSchema = new mongoose.Schema({
    course: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Course',
        required: [true, 'ID Khóa học là bắt buộc']
    },
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'ID Sinh viên là bắt buộc']
    },
    status: {
        type: String,
        enum: ['PRESENT', 'ABSENT', 'EXCUSED', 'LATE'],
        required: [true, 'Trạng thái điểm danh là bắt buộc']
    },
    weekNumber: {
        type: Number,
        required: [true, 'Số tuần là bắt buộc'],
        min: [1, 'Tuần phải lớn hơn hoặc bằng 1'],
        max: [20, 'Tuần không được vượt quá 20']
    },
    sessionDate: {
        type: Date,
    },
    recordedAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true,
    versionKey: false
})

// Unique compound index: mỗi (course, student, weekNumber) chỉ có 1 bản ghi
AttendanceSchema.index(
    { course: 1, student: 1, weekNumber: 1 },
    { unique: true }
)

export default mongoose.model('Attendance', AttendanceSchema)