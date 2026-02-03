const mongoose = require('mongoose')

const AssignmentSchema = new mongoose.Schema({
    course: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Course'
    },
    week: Number,
    title: String,
    description: String,
    type: {
        type: String,
        enum: ['HOMEWORK', 'QUIZ', 'PRACTICE']
    },
    dueDate: Date,
    maxScore: Number
}, { timestamps: true })

module.exports = mongoose.model('Assignment', AssignmentSchema)
