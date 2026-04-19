import mongoose from 'mongoose'

const CourseSchema = new mongoose.Schema({
    courseCode: { type: String, required: true },
    courseName: { type: String, required: true },
    semester: { type: String },
    credits: { 
        type: Number, 
        default: 3, 
        min: [1, 'Số tín chỉ tối thiểu là 1'], 
        max: [10, 'Số tín chỉ tối đa là 10'] 
    },
    description: { type: String },
    lecturerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    // 🛡️ MỚI THÊM: Cấu trúc điểm (Gộp từ bảng CourseGradeConfig cũ)
    gradeComponents: [
        {
            name: { 
                type: String, 
                required: [true, 'Tên đầu điểm là bắt buộc'], 
                trim: true 
            },
            weight: { 
                type: Number, 
                required: [true, 'Hệ số % là bắt buộc'], 
                min: 1, 
                max: 100 
            },
            type: { 
                type: String, 
                enum: ['ATTENDANCE', 'ASSIGNMENT', 'MIDTERM', 'FINAL_EXAM', 'OTHER'],
                required: true
            },
            isMandatory: { 
                type: Boolean, 
                default: false 
            }
        }
    ]
}, { 
    timestamps: true,
    versionKey: false 
})

export default mongoose.model('Course', CourseSchema)