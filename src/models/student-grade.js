import mongoose from 'mongoose'

const ComponentScoreSchema = new mongoose.Schema({
    componentId: { 
        type: mongoose.Schema.Types.ObjectId, 
        required: true // Trỏ đến _id của component nằm trong mảng gradeComponents của bảng Course
    }, 
    score: { 
        type: Number, 
        min: 0, 
        max: 10, 
        default: null 
    }
}, { _id: false })

const StudentGradeSchema = new mongoose.Schema({
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    componentScores: [ComponentScoreSchema],
    finalExamScore: { type: Number, min: 0, max: 10, default: null },
    isLocked: { type: Boolean, default: false }, 
    isExported: { type: Boolean, default: false }
}, { timestamps: true, versionKey: false })

StudentGradeSchema.index({ course: 1, student: 1 }, { unique: true })

export default mongoose.model('StudentGrade', StudentGradeSchema)