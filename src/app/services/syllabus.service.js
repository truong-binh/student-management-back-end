import Syllabus from '@/models/syllabus'
import Course from '@/models/course'
import CourseStudent from '@/models/course-student'
import cloudinary from '@/configs/cloudinary'

// Check permission helper
const checkLecturerPermission = async (userId, courseId) => {
    const course = await Course.findById(courseId)
    if (!course) throw new Error('Course not found')
    if (course.lecturerId.toString() !== userId.toString()) {
        const error = new Error('Only course lecturer can perform this action')
        error.status = 403
        throw error
    }
    return course
}

// Check if user enrolled in course (lecturer or student)
const checkEnrolled = async (userId, courseId) => {
    const course = await Course.findById(courseId)
    if (!course) throw new Error('Course not found')
    
    // Check if user is lecturer
    if (course.lecturerId.toString() === userId.toString()) {
        return true
    }
    
    // Check if user is enrolled student
    const enrollment = await CourseStudent.findOne({
        course: courseId,
        student: userId
    })
    
    if (!enrollment) {
        const error = new Error('You are not enrolled in this course')
        error.status = 403
        throw error
    }
    
    return true
}

export const syllabusService = {
    async createSyllabus(courseId, userId, data) {
        // Check permission first
        await checkLecturerPermission(userId, courseId)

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

    // Get syllabus by courseId (check if enrolled - lecturer or student)
    async getSyllabusByCourseId(courseId, userId) {
        // Check permission - must be lecturer or enrolled student
        await checkEnrolled(userId, courseId)
        
        return await Syllabus.findOne({ courseId }).populate('courseId')
    },

    // Update syllabus (file update)
    async updateSyllabus(courseId, userId, data) {
        // Check permission first
        await checkLecturerPermission(userId, courseId)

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
    async deleteSyllabus(courseId, userId) {
        // Check permission first
        await checkLecturerPermission(userId, courseId)

        const syllabus = await Syllabus.findOne({ courseId })
        if (!syllabus) throw new Error('Syllabus not found')

        // Delete file on Cloudinary
        if (syllabus.publicId) {
            await cloudinary.uploader.destroy(syllabus.publicId, { resource_type: 'raw' })
        }

        return await Syllabus.findByIdAndDelete(syllabus._id)
    },
}
