const mongoose = require('mongoose')

const FileSchema = new mongoose.Schema({
    submission: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Submission'
    },
    fileName: String,
    fileType: String,
    fileSize: Number,
    uploadedAt: {
        type: Date,
        default: Date.now
    }
})

module.exports = mongoose.model('File', FileSchema)
