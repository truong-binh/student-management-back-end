const mongoose = require('mongoose')

const UserSchema = new mongoose.Schema({
    userCode: {
        type: String,
        unique: true,
        required: true,
        uppercase: true,
        trim: true,
        match: [/^B\d{2}[A-Z]{4}\d{3}$/, 'Mã sinh viên không đúng định dạng']
    },
    email: { type: String, unique: true, required: true },
    password: { type: String, required: true },
    userCodeYear: { type: String },
    fullName: String,
    className: String,
    birthDate: Date,
    role: {
        type: String,
        enum: ['STUDENT', 'LECTURER'],
        required: true
    },
    status: {
        type: String,
        enum: ['ACTIVE', 'INACTIVE'],
        default: 'INACTIVE'
    },
    emailVerified: {
        type: Boolean,
        default: false
    },
    verificationToken: String,
    verificationTokenExpires: Date,
    resetPasswordToken: String,
    resetPasswordExpires: Date,

}, { timestamps: true })

module.exports = mongoose.model('User', UserSchema)