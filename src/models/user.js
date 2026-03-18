const mongoose = require('mongoose')

const UserSchema = new mongoose.Schema({
    userCode: { type: String, unique: true, required: true },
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
