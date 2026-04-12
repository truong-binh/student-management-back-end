import Syllabus from '@/models/syllabus'
import Course from '@/models/course'
import CourseStudent from '@/models/course-student'
import cloudinary from '@/configs/cloudinary'

// Kiểm tra quyền Giảng viên
const checkLecturerPermission = async (userId, courseId) => {
    const course = await Course.findById(courseId)
    if (!course) throw new Error('Khóa học không tồn tại')
    if (course.lecturerId.toString() !== userId.toString()) {
        const error = new Error('Chỉ giảng viên của khóa học mới được thực hiện hành động này')
        error.status = 403
        throw error
    }
    return course
}

// Kiểm tra xem user có phải giảng viên hoặc sinh viên của khóa học
const checkEnrolled = async (userId, courseId) => {
    const course = await Course.findById(courseId)
    if (!course) throw new Error('Khóa học không tồn tại')
    
    // Kiểm tra nếu là giảng viên
    if (course.lecturerId.toString() === userId.toString()) {
        return true
    }
    
    // Kiểm tra nếu là sinh viên đã đăng ký
    const enrollment = await CourseStudent.findOne({
        course: courseId,
        student: userId
    })
    
    if (!enrollment) {
        const error = new Error('Bạn không được đăng ký khóa học này')
        error.status = 403
        throw error
    }
    
    return true
}

export const syllabusService = {
    async createSyllabus(courseId, userId, data) {
        // Kiểm tra quyền trước
        await checkLecturerPermission(userId, courseId)

        const syllabus = await Syllabus.findOne({ courseId })
        if (syllabus) {
            // Xóa file cũ trên Cloudinary
            if (syllabus.publicId) {
                await cloudinary.uploader.destroy(syllabus.publicId, { resource_type: 'raw' })
            }
            // Cập nhật bản ghi cũ
            return await Syllabus.findByIdAndUpdate(
                syllabus._id,
                {
                    ...data,
                    version: (syllabus.version || 1) + 1,
                },
                { new: true }
            )
        }

        // Tạo mới
        return await Syllabus.create({ courseId, ...data })
    },

    // Lấy đề cương (kiểm tra xem user là giảng viên hoặc sinh viên)
    async getSyllabusByCourseId(courseId, userId) {
        // Kiểm tra quyền - phải là giảng viên hoặc sinh viên đã đăng ký
        await checkEnrolled(userId, courseId)
        
        return await Syllabus.findOne({ courseId }).populate('courseId')
    },

    // Cập nhật đề cương
    async updateSyllabus(courseId, userId, data) {
        // Kiểm tra quyền trước
        await checkLecturerPermission(userId, courseId)

        const syllabus = await Syllabus.findOne({ courseId })
        if (!syllabus) throw new Error('Không tìm thấy đề cương')

        // Xóa file cũ nếu tải file mới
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

    // Xóa đề cương
    async deleteSyllabus(courseId, userId) {
        // Kiểm tra quyền trước
        await checkLecturerPermission(userId, courseId)

        const syllabus = await Syllabus.findOne({ courseId })
        if (!syllabus) throw new Error('Không tìm thấy đề cương')

        // Xóa file trên Cloudinary
        if (syllabus.publicId) {
            await cloudinary.uploader.destroy(syllabus.publicId, { resource_type: 'raw' })
        }

        return await Syllabus.findByIdAndDelete(syllabus._id)
    },
}
