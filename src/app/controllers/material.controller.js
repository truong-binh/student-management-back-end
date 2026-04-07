import mongoose from 'mongoose'
import Course from '@/models/course' // Nhớ trỏ đúng đường dẫn Model của bạn
import CourseStudent from '../../models/course-student'
import { materialService } from '../services/material.service.js'
import { notifyMaterialNew } from '../services/notification.service'

// Helper chống XSS
const sanitizeText = (text) => text.replace(/</g, '&lt;').replace(/>/g, '&gt;')

// ==========================================
// [POST] TẢI TÀI LIỆU LÊN
// ==========================================
export const uploadMaterials = async (req, res) => {
    try {
        const { courseId } = req.params
        let { title } = req.body
        const userId = req.user.id
        const userRole = req.user.role.toUpperCase()

        // 🛡️ Bắt lỗi ID sai định dạng
        if (!mongoose.isValidObjectId(courseId)) {
            return res.status(400).json({ success: false, message: 'Course ID sai định dạng' })
        }

        // 🛡️ Fix lỗi: Gửi sai tên field (dùng files thay vì attachments)
        // Nếu req.files bị undefined hoặc mảng rỗng, chặn ngay lập tức
        const files = req.files
        if (!files || files.length === 0) {
            return res.status(400).json({ success: false, message: 'Không tìm thấy file đính kèm. Vui lòng kiểm tra lại tên field' })
        }

        const course = await Course.findById(courseId)
        if (!course) {
            return res.status(404).json({ success: false, message: 'Không tìm thấy khóa học' })
        }

        // 🛡️ Fix lỗi: GV khác (không dạy lớp) thử upload
        if (userRole !== 'LECTURER' || course.lecturerId.toString() !== userId.toString()) {
            return res.status(403).json({ success: false, message: 'Chỉ giảng viên phụ trách lớp mới có quyền tải tài liệu' })
        }

        if (title) {
            title = sanitizeText(title.trim())
        }

        const materials = []
        
        for (const file of files) {
            // 🛡️ Fix lỗi 500: Upload file không có phần mở rộng (No extension)
            // Cắt chuỗi an toàn: Kiểm tra xem tên file có chứa dấu '.' không
            const hasExtension = file.originalname.includes('.')
            const ext = hasExtension ? file.originalname.split('.').pop().toLowerCase() : 'unknown'
            
            const materialData = {
                courseId,
                title: title || file.originalname,
                fileUrl: file.path,                
                publicId: file.filename,           
                type: ext,                         
            }

            const newMaterial = await materialService.createMaterial(materialData)
            materials.push(newMaterial)
            titles.push(materialTitle)
        }

        notifyMaterialNew({ courseId, titles }).catch((err) =>
            console.error('[Notification] notifyMaterialNew failed:', err)
        )

        res.status(201).json({ success: true, data: materials })
    } catch (error) {
        res.status(500).json({ success: false, message: 'Lỗi máy chủ: ' + error.message })
    }
}

// ==========================================
// [GET] LẤY DANH SÁCH TÀI LIỆU
// ==========================================
export const getMaterials = async (req, res) => {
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

        // 🛡️ Fix lỗi: Sinh viên ngoài lớp truy cập (Privacy Check)
        if (userRole === 'LECTURER') {
            if (course.lecturerId.toString() !== userId.toString()) {
                return res.status(403).json({ success: false, message: 'Bạn không phụ trách lớp học này' })
            }
        } else if (userRole === 'STUDENT') {
            const isEnrolled = await CourseStudent.findOne({ course: courseId, student: userId })
            if (!isEnrolled) {
                return res.status(403).json({ success: false, message: 'Bạn chưa tham gia lớp học này' })
            }
        } else {
            return res.status(403).json({ success: false, message: 'Quyền truy cập không hợp lệ' })
        }

        const materials = await materialService.getMaterialsByCourseId(courseId)
        res.status(200).json({ success: true, data: materials })
    } catch (error) {
        res.status(500).json({ success: false, message: error.message })
    }
}

// ==========================================
// [PATCH] CẬP NHẬT TIÊU ĐỀ
// ==========================================
export const updateMaterial = async (req, res) => {
    try {
        const { courseId, materialId } = req.params
        let { title } = req.body
        const userId = req.user.id

        if (!mongoose.isValidObjectId(courseId) || !mongoose.isValidObjectId(materialId)) {
            return res.status(400).json({ success: false, message: 'ID sai định dạng' })
        }

        if (!title || title.trim().length === 0) {
            return res.status(400).json({ success: false, message: 'Tiêu đề không được để trống' })
        }
        title = sanitizeText(title.trim())

        const course = await Course.findById(courseId)
        if (!course) return res.status(404).json({ success: false, message: 'Khóa học không tồn tại' })

        // 🛡️ Fix lỗi: Giảng viên khác thử cập nhật
        if (req.user.role.toUpperCase() !== 'LECTURER' || course.lecturerId.toString() !== userId.toString()) {
            return res.status(403).json({ success: false, message: 'Chỉ giảng viên phụ trách lớp mới được cập nhật' })
        }

        // Tìm tài liệu để kiểm tra tính hợp lệ
        const material = await materialService.getMaterialById(materialId) // Nhớ thêm hàm findById trong service
        if (!material) {
            return res.status(404).json({ success: false, message: 'Không tìm thấy tài liệu' })
        }
        if (material.courseId.toString() !== courseId.toString()) {
            return res.status(400).json({ success: false, message: 'Tài liệu không thuộc khóa học này' })
        }

        const updatedMaterial = await materialService.updateMaterial(materialId, { title })
        res.status(200).json({ success: true, data: updatedMaterial })
    } catch (error) {
        res.status(500).json({ success: false, message: error.message })
    }
}

// ==========================================
// [DELETE] XÓA TÀI LIỆU
// ==========================================
export const deleteMaterial = async (req, res) => {
    try {
        const { courseId, materialId } = req.params
        const userId = req.user.id

        if (!mongoose.isValidObjectId(courseId) || !mongoose.isValidObjectId(materialId)) {
            return res.status(400).json({ success: false, message: 'ID sai định dạng' })
        }

        const course = await Course.findById(courseId)
        if (!course) return res.status(404).json({ success: false, message: 'Khóa học không tồn tại' })
        
        // 🛡️ Fix lỗi: Giảng viên không phụ trách lớp thử xóa
        if (req.user.role.toUpperCase() !== 'LECTURER' || course.lecturerId.toString() !== userId.toString()) {
            return res.status(403).json({ success: false, message: 'Chỉ giảng viên phụ trách lớp mới được xóa' })
        }

        // 🛡️ Fix chùm 3 lỗi: 
        // - Xóa với Material ID không tồn tại
        // - Xóa lại tài liệu vừa mới xóa xong
        // - Xóa tài liệu nhưng truyền sai Course ID
        const material = await materialService.getMaterialById(materialId) 
        if (!material) {
            return res.status(404).json({ success: false, message: 'Tài liệu không tồn tại hoặc đã bị xóa' })
        }
        
        if (material.courseId.toString() !== courseId.toString()) {
            return res.status(400).json({ success: false, message: 'Tài liệu này không thuộc về khóa học đã chỉ định' })
        }

        // 🛡️ Fix lỗi 500 khi Giảng viên hợp lệ xóa: 
        // Lỗi này xảy ra ở Service khi Cloudinary tìm không ra file. 
        // Ta xử lý triệt để logic xóa ở Service là xong.
        await materialService.deleteMaterial(materialId)
        res.status(200).json({ success: true, message: 'Đã xóa tài liệu thành công' })
    } catch (error) {
        res.status(500).json({ success: false, message: error.message })
    }
}