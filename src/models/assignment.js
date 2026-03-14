import mongoose from 'mongoose'

const AssignmentSchema = new mongoose.Schema({
    courseId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Course',
        required: [true, 'ID Khóa học là bắt buộc']
    },
    title: { 
        type: String, 
        required: [true, 'Tiêu đề bài tập là bắt buộc'],
        trim: true 
    },
    description: { 
        type: String, 
        trim: true 
    },
    fileUrl: {
        type: String,
        trim: true // Link file bài tập từ hệ thống upload trả về
    },
    dueDate: { 
        type: Date, 
        required: [true, 'Hạn nộp bài là bắt buộc']
    },
    maxScore: { 
        type: Number, 
        default: 10,
        min: [0, 'Điểm không được âm'],
        max: [100, 'Điểm tối đa là 100']
    }
}, { 
    timestamps: true,
    versionKey: false 
})

export default mongoose.model('Assignment', AssignmentSchema)