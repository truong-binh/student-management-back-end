import mongoose from 'mongoose'

const materialSchema = new mongoose.Schema(
    {
        courseId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Course',
            required: true,
        },
        title: {
            type: String,
            required: true,
        },
        fileUrl: {
            type: String,
            required: true,
        },
        publicId: {
            type: String,
            required: true,
        },
        type: {
            type: String,
            required: true,
            // Ví dụ: lưu 'pdf', 'docx', 'cpp' để frontend biết đường render icon
        },
    },
    {
        timestamps: true,
    }
)

const Material = mongoose.model('Material', materialSchema)

export default Material