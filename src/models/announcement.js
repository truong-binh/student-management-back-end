import mongoose from 'mongoose'

const announcementSchema = new mongoose.Schema(
    {
        courseId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Course',
            required: true,
        },
        content: {
            type: String,
            required: true,
        },
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User', 
            required: true,
        },
    },
    {
        timestamps: true, 
    }
)

const Announcement = mongoose.model('Announcement', announcementSchema)

export default Announcement