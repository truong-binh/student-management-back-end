const mongoose = require('mongoose')

const FileItemSchema = new mongoose.Schema(
    {
        fileUrl: { type: String, required: true },
        fileName: { type: String, default: '' },
    },
    { _id: false }
)

const SubmissionSchema = new mongoose.Schema({
    assignment: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Assignment',
        required: true
    },

    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    fileName: { type: String },
    submittedAt: {
        type: Date,
        default: Date.now
    },
    status: {
        type: String,
        enum: ['NOT_SUBMITTED', 'SUBMITTED', 'LATE', 'GRADED'],
        default: 'NOT_SUBMITTED'
    },

    files: {
        type: [FileItemSchema],
        default: [],
    },

    fileUrl: {
        type: String,
    },
    score: {
        type: Number,
        min: 0,
        max: 10
    },
    aiFeedback: {
        type: String,
        default: null
    },   

    aiFeedbackData: {
        summary: String,
        strengths: [String],
        errors: [
            {
                location: String,
                line: Number,      // Thêm mới
                snippet: String,   // Thêm mới
                issue: String,
                suggestion: String,
                _id: false
            }
        ],
        feedback: String
    },
    
    gradedAt: Date,

    ///học sinh phản hồi

    studentFeedback: {
        content: { type: String, trim: true, maxlength: 1000 },
        submittedAt: { type: Date }
    },
    lecturerReply: {
        content: { type: String, trim: true, maxlength: 1000 },
        repliedAt: { type: Date }
    },
    feedbackStatus: {
        type: String,
        enum: ['NONE', 'PENDING', 'RESOLVED'],
        default: 'NONE'
    }


}, { timestamps: true })

SubmissionSchema.index({ assignment: 1, student: 1 }, { unique: true })

module.exports = mongoose.model('Submission', SubmissionSchema)
