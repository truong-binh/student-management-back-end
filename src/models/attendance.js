const mongoose = require('mongoose')

const AttendanceSchema = new mongoose.Schema({
    course: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Course'
    },
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    status: {
        type: String,
        enum: ['PRESENT', 'ABSENT']
    },
    recordedAt: {
        type: Date,
        default: Date.now
    }
})

module.exports = mongoose.model('Attendance', AttendanceSchema)
