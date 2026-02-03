const mongoose = require('mongoose')

const SubmissionSchema = new mongoose.Schema({
    assignment: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Assignment'
    },
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    submittedAt: Date,
    status: {
        type: String,
        enum: ['NOT_SUBMITTED', 'SUBMITTED', 'LATE', 'GRADED'],
        default: 'NOT_SUBMITTED'
    },
    score: Number,
    aiFeedback: String,
    gradedAt: Date
}, { timestamps: true })

SubmissionSchema.index({ assignment: 1, student: 1 }, { unique: true })

module.exports = mongoose.model('Submission', SubmissionSchema)
