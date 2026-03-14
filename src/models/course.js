const mongoose = require('mongoose')



const CourseSchema = new mongoose.Schema({
    courseCode: { type: String, required: true },
    courseName: { type: String, required: true },
    semester: { type: String },
    credits: { type: Number, default: 3, min: [1, 'Số tín chỉ tối thiểu là 1'], max: [10, 'Số tín chỉ tối đa là 10'] },
    description: { type: String },
    lecturerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }
}, { timestamps: true })

export default mongoose.model('Course', CourseSchema)

