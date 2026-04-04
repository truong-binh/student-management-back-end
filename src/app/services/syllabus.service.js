import Syllabus from '@/models/syllabus'
import Course from '@/models/course'
import cloudinary from '@/configs/cloudinary'

export const syllabusService = {
    // Create syllabus (upload file to Cloudinary)
    async createSyllabus(courseId, data) {
        const course = await Course.findById(courseId)
        if (!course) throw new Error('Course not found')

        const syllabus = await Syllabus.findOne({ courseId })
        if (syllabus) {
            // Delete old file on Cloudinary
            if (syllabus.publicId) {
                await cloudinary.uploader.destroy(syllabus.publicId, { resource_type: 'raw' })
            }
            // Update existing
            return await Syllabus.findByIdAndUpdate(
                syllabus._id,
                {
                    ...data,
                    version: (syllabus.version || 1) + 1,
                },
                { new: true }
            )
        }

        // Create new
        return await Syllabus.create({ courseId, ...data })
    },

    // Get syllabus by courseId
    async getSyllabusByCourseId(courseId) {
        return await Syllabus.findOne({ courseId }).populate('courseId')
    },

    // Update syllabus (file update)
    async updateSyllabus(courseId, data) {
        const syllabus = await Syllabus.findOne({ courseId })
        if (!syllabus) throw new Error('Syllabus not found')

        // Delete old file if new file provided
        if (data.fileUrl && data.publicId && syllabus.publicId) {
            await cloudinary.uploader.destroy(syllabus.publicId, { resource_type: 'raw' })
        }

        return await Syllabus.findByIdAndUpdate(
            syllabus._id,
            {
                ...data,
                version: (syllabus.version || 1) + 1,
            },
            { new: true }
        )
    },

    // Delete syllabus
    async deleteSyllabus(courseId) {
        const syllabus = await Syllabus.findOne({ courseId })
        if (!syllabus) throw new Error('Syllabus not found')

        // Delete file on Cloudinary
        if (syllabus.publicId) {
            await cloudinary.uploader.destroy(syllabus.publicId, { resource_type: 'raw' })
        }

        return await Syllabus.findByIdAndDelete(syllabus._id)
    },
}
