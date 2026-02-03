const mongoose = require('mongoose')

const CourseSchema = new mongoose.Schema({
    courseCode: String,
    courseName: String,
    semester: String,
    credits: Number,
    lecturer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }
}, { timestamps: true })

module.exports = mongoose.model('Course', CourseSchema)
