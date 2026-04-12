import mongoose from 'mongoose'
import Course from '../../models/course.js' // Chỉnh lại đường dẫn model cho khớp
import CourseStudent from '../../models/course-student.js'
import Announcement from '../../models/announcement.js'
import { notifyAnnouncementNew } from './notification.service.js'

const sanitizeText = (text) => text.replace(/</g, '&lt;').replace(/>/g, '&gt;')

const createError = (status, message) => {
    const err = new Error(message)
    err.status = status
    return err
}

class AnnouncementService {
    async createAnnouncement({ courseId, content, userId, userRole }) {
        if (!mongoose.isValidObjectId(courseId)) throw createError(400, 'Course ID sai định dạng')
        if (!content || content.trim().length === 0) throw createError(400, 'Nội dung không được để trống')
        
        content = content.trim()
        if (content.length > 2000) throw createError(400, 'Nội dung không được vượt quá 2000 ký tự')
        content = sanitizeText(content)

        const course = await Course.findById(courseId)
        if (!course) throw createError(404, 'Không tìm thấy khóa học')

        if (userRole !== 'LECTURER' || course.lecturerId.toString() !== userId.toString()) {
            throw createError(403, 'Chỉ giảng viên phụ trách lớp mới có quyền đăng thông báo')
        }

        const newAnnouncement = await Announcement.create({
            courseId,
            content,
            createdBy: userId,
        })

        notifyAnnouncementNew({ courseId, content }).catch((err) =>
            console.error('[Notification] notifyAnnouncementNew failed:', err)
        )

        return newAnnouncement
    }

    async getAnnouncementsByCourse({ courseId, userId, userRole }) {
        if (!mongoose.isValidObjectId(courseId)) throw createError(400, 'Course ID sai định dạng')

        const course = await Course.findById(courseId)
        if (!course) throw createError(404, 'Không tìm thấy khóa học')

        if (userRole === 'LECTURER') {
            if (course.lecturerId.toString() !== userId.toString()) {
                throw createError(403, 'Bạn không phụ trách lớp học này')
            }
        } else if (userRole === 'STUDENT') {
            const isEnrolled = await CourseStudent.findOne({ course: courseId, student: userId })
            if (!isEnrolled) throw createError(403, 'Bạn chưa tham gia lớp học này')
        } else {
            throw createError(403, 'Quyền truy cập không hợp lệ')
        }

        return await Announcement.find({ courseId })
            .sort({ createdAt: -1 })
            .populate('createdBy', 'name avatar')
    }

    async deleteAnnouncement({ courseId, annoId, userId, userRole }) {
        if (!mongoose.isValidObjectId(courseId) || !mongoose.isValidObjectId(annoId)) {
            throw createError(400, 'ID sai định dạng')
        }

        const course = await Course.findById(courseId)
        if (!course) throw createError(404, 'Khóa học không tồn tại')
        
        if (userRole !== 'LECTURER' || course.lecturerId.toString() !== userId.toString()) {
            throw createError(403, 'Chỉ giảng viên phụ trách lớp mới được xóa')
        }

        const announcement = await Announcement.findById(annoId)
        if (!announcement) throw createError(404, 'Không tìm thấy thông báo')
        if (announcement.courseId.toString() !== courseId.toString()) {
            throw createError(400, 'Thông báo này không thuộc về khóa học đã chỉ định')
        }

        await Announcement.findByIdAndDelete(annoId)
        return true
    }
}

export default new AnnouncementService()