const mongoose = require('mongoose')

const UserSchema = new mongoose.Schema({
    userCode: { type: String, unique: true },
    email: { type: String, unique: true, required: true },
    password: { type: String, required: true },
    fullName: String,
    role: {
        type: String,
        enum: ['STUDENT', 'LECTURER'],
        required: true
    },
    status: {
        type: String,
        enum: ['ACTIVE', 'INACTIVE'],
        default: 'ACTIVE'
    }
}, { timestamps: true })

module.exports = mongoose.model('User', UserSchema)
