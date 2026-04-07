import mongoose from 'mongoose'
import Course from '@/models/course' // Nhớ trỏ đúng đường dẫn Model của bạn
import CourseStudent from '../../models/course-student'
import { announcementService } from '../services/announcement.service.js'

// Hàm helper nhỏ để chống XSS cơ bản (Biến thẻ <script> thành text vô hại)
// (Khuyến nghị: Dùng thư viện 'sanitize-html' cho dự án thực tế)
const sanitizeText = (text) => text.replace(/</g, '&lt;').replace(/>/g, '&gt;')
// ==========================================
// [POST] TẠO THÔNG BÁO
// ==========================================
export const createAnnouncement = async (req, res) => {
    try {
        const { courseId } = req.params
        let { content } = req.body
        const userId = req.user.id
        const userRole = req.user.role.toUpperCase()

        // 🛡️ CHỐT 1: Fix lỗi 500 Invalid UUID/ObjectId
        if (!mongoose.isValidObjectId(courseId)) {
            return res.status(400).json({ success: false, message: 'Course ID sai định dạng' })
        }

        // 🛡️ CHỐT 2: Fix lỗi Nội dung khoảng trắng & Quá dài
        if (!content || content.trim().length === 0) {
            return res.status(400).json({ success: false, message: 'Nội dung không được để trống' })
        }
        content = content.trim()
        if (content.length > 2000) {
            return res.status(400).json({ success: false, message: 'Nội dung không được vượt quá 2000 ký tự' })
        }

        // 🛡️ CHỐT 3: Fix lỗi XSS Attack
        content = sanitizeText(content)
        // 🛡️ CHỐT 4: Kiểm tra Khóa học tồn tại
        const course = await Course.findById(courseId)
        if (!course) {
            return res.status(404).json({ success: false, message: 'Không tìm thấy khóa học' })
        }

        // 🛡️ CHỐT 5: Fix lỗi GV đăng bài vào lớp mình không dạy
        if (userRole !== 'LECTURER' || course.lecturerId.toString() !== userId.toString()) {
            return res.status(403).json({ success: false, message: 'Chỉ giảng viên phụ trách lớp mới có quyền đăng thông báo' })
        }

        // Vượt qua 5 chốt chặn -> Lưu database
        const newAnnouncement = await announcementService.createAnnouncement({
            courseId,
            content,
            createdBy: userId,
        })

        notifyAnnouncementNew({ courseId, content }).catch((err) =>
            console.error('[Notification] notifyAnnouncementNew failed:', err)
        )

        res.status(201).json({ success: true, data: newAnnouncement })
    } catch (error) {
        // Mongoose văng lỗi vào catch thì sẽ là lỗi server thực sự (chống NoSQL Injection)
        res.status(500).json({ success: false, message: 'Lỗi máy chủ: ' + error.message })
    }
}

// ==========================================
// [GET] LẤY DANH SÁCH THÔNG BÁO
// ==========================================
export const getAnnouncements = async (req, res) => {
    try {
        const { courseId } = req.params
        const userId = req.user.id
        const userRole = req.user.role.toUpperCase()

        if (!mongoose.isValidObjectId(courseId)) {
            return res.status(400).json({ success: false, message: 'Course ID sai định dạng' })
        }

        const course = await Course.findById(courseId)
        if (!course) {
            return res.status(404).json({ success: false, message: 'Không tìm thấy khóa học' })
        }

        // 🛡️ CHỐT BẢO MẬT: Phân quyền xem (Fix lỗi người lạ xem lén)
        if (userRole === 'LECTURER') {
            // Nếu là GV: Phải là GV dạy lớp này
            if (course.lecturerId.toString() !== userId.toString()) {
                return res.status(403).json({ success: false, message: 'Bạn không phụ trách lớp học này' })
            }
        } else if (userRole === 'STUDENT') {
            // Nếu là SV: Dò trong bảng CourseStudent xem có tên không
            const isEnrolled = await CourseStudent.findOne({ course: courseId, student: userId })
            if (!isEnrolled) {
                return res.status(403).json({ success: false, message: 'Bạn chưa tham gia lớp học này' })
            }
        } else {
            return res.status(403).json({ success: false, message: 'Quyền truy cập không hợp lệ' })
        }

        const announcements = await announcementService.getAnnouncementsByCourseId(courseId)
        res.status(200).json({ success: true, data: announcements })
    } catch (error) {
        res.status(500).json({ success: false, message: error.message })
    }
}

// ==========================================
// [DELETE] XÓA THÔNG BÁO
// ==========================================
export const deleteAnnouncement = async (req, res) => {
    try {
        const { courseId, annoId } = req.params
        const userId = req.user.id

        // 1. Kiểm tra ID hợp lệ
        if (!mongoose.isValidObjectId(courseId) || !mongoose.isValidObjectId(annoId)) {
            return res.status(400).json({ success: false, message: 'ID sai định dạng' })
        }

        // 2. Kiểm tra quyền sở hữu khóa học của Giảng viên
        const course = await Course.findById(courseId)
        if (!course) return res.status(404).json({ success: false, message: 'Khóa học không tồn tại' })
        
        if (req.user.role.toUpperCase() !== 'LECTURER' || course.lecturerId.toString() !== userId.toString()) {
            return res.status(403).json({ success: false, message: 'Chỉ giảng viên phụ trách lớp mới được xóa' })
        }

        // 🛡️ CHỐT CUỐI: Fix lỗi "Xóa tài liệu nhưng truyền sai Course ID" 
        // Phải đảm bảo cái thông báo này thực sự nằm trong cái courseId này
        const announcement = await announcementService.getAnnouncementById(annoId) // Yêu cầu bạn viết thêm hàm findById trong service
        if (!announcement) {
            return res.status(404).json({ success: false, message: 'Không tìm thấy thông báo' })
        }
        
        if (announcement.courseId.toString() !== courseId.toString()) {
            return res.status(400).json({ success: false, message: 'Thông báo này không thuộc về khóa học đã chỉ định' })
        }

        await announcementService.deleteAnnouncement(annoId)

        res.status(200).json({ success: true, message: 'Đã xóa thông báo thành công' })
    } catch (error) {
        res.status(500).json({ success: false, message: error.message })
    }
}