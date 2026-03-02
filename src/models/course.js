const mongoose = require('mongoose')



const CourseSchema = new mongoose.Schema({
    courseCode: { type: String, required: true },
    courseName: { type: String, required: true },
    semester: { type: String },
    credits: { type: Number, default: 3 },
    lecturerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }
}, { timestamps: true })

export default mongoose.model('Course', CourseSchema)