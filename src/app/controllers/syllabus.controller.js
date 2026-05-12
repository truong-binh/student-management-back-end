import { syllabusService } from '../services/syllabus.service.js'
import Course from '@/models/course'
import { notifySyllabusNew } from '../services/notification.service'

// [GET] /:courseId/syllabus - Xem đề cương
export const getSyllabus = async (req, res, next) => {
    try {
        const { courseId } = req.params
        const userId = req.user?.id
        
        // Service kiểm tra xem user có được phép xem hay không
        const syllabus = await syllabusService.getSyllabusByCourseId(courseId, userId)
        // Trả về object rỗng nếu không có đề cương (không trả 404)
        res.status(200).json({ success: true, data: syllabus || {} })
    } catch (error) {
        next(error)
    }
}

// [POST] /:courseId/syllabus - Tải lên đề cương
export const uploadSyllabus = async (req, res, next) => {
    try {
        const { courseId } = req.params
        const userId = req.user?.id
        const file = req.files?.[0]

        if (!file) {
            return res.status(400).json({ success: false, message: 'Vui lòng chọn file để tải lên' })
        }

        const syllabusData = {
            title: req.body.title || file.originalname,
            fileUrl: file.path,
            publicId: file.filename,
        }

        // Service kiểm tra quyền của giảng viên
        const syllabus = await syllabusService.createSyllabus(courseId, userId, syllabusData)
        res.status(201).json({ success: true, data: syllabus })
    } catch (error) {
        next(error)
    }
}

// [PATCH] /:courseId/syllabus - Cập nhật đề cương
export const updateSyllabus = async (req, res, next) => {
    try {
        const { courseId } = req.params
        const userId = req.user?.id
        const file = req.files?.[0]

        const updateData = {}
        if (req.body.title) updateData.title = req.body.title
        if (file) {
            updateData.fileUrl = file.path
            updateData.publicId = file.filename
        }

        // Service kiểm tra quyền của giảng viên
        const syllabus = await syllabusService.updateSyllabus(courseId, userId, updateData)
        res.status(200).json({ success: true, data: syllabus })
    } catch (error) {
        next(error)
    }
}

// [DELETE] /:courseId/syllabus - Xóa đề cương
export const deleteSyllabus = async (req, res, next) => {
    try {
        const { courseId } = req.params
        const userId = req.user?.id

        // Service kiểm tra quyền của giảng viên
        await syllabusService.deleteSyllabus(courseId, userId)
        res.status(200).json({ success: true, message: 'Đã xóa đề cương thành công' })
    } catch (error) {
        next(error)
    }
}