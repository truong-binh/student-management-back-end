const mongoose = require('mongoose')

const CourseStudentSchema = new mongoose.Schema({
    course: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Course',
        required: true
    },
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    joinedAt: {
        type: Date,
        default: Date.now
    }
})

CourseStudentSchema.index(
    { course: 1, student: 1 },
    { unique: true }
)

module.exports = mongoose.model('CourseStudent', CourseStudentSchema)
