import mongoose from 'mongoose'
import Course from '../../models/course.js'
import CourseStudent from '../../models/course-student.js'
import Material from '../../models/material.js'
import cloudinary from '../../configs/cloudinary.js'
import { notifyMaterialNew } from './notification.service.js'

const sanitizeText = (text) => text.replace(/</g, '&lt;').replace(/>/g, '&gt;')

const createError = (status, message) => {
    const err = new Error(message)
    err.status = status
    return err
}

class MaterialService {
    async uploadMaterials({ courseId, title, files, userId, userRole }) {
        if (!mongoose.isValidObjectId(courseId)) throw createError(400, 'Course ID sai định dạng')
        if (!files || files.length === 0) throw createError(400, 'Không tìm thấy file đính kèm. Vui lòng kiểm tra lại')

        const course = await Course.findById(courseId)
        if (!course) throw createError(404, 'Không tìm thấy khóa học')

        if (userRole !== 'LECTURER' || course.lecturerId.toString() !== userId.toString()) {
            throw createError(403, 'Chỉ giảng viên phụ trách lớp mới có quyền tải tài liệu')
        }

        const safeTitle = title ? sanitizeText(title.trim()) : null
        const materials = []
        const titles = []
        
        for (const file of files) {
            const hasExtension = file.originalname.includes('.')
            const ext = hasExtension ? file.originalname.split('.').pop().toLowerCase() : 'unknown'
            
            const materialData = {
                courseId,
                title: safeTitle || file.originalname,
                fileUrl: file.path,                
                publicId: file.filename,           
                type: ext,                         
            }
            
            const newMaterial = await Material.create(materialData)
            materials.push(newMaterial)
            titles.push(safeTitle || file.originalname) 
        }

        notifyMaterialNew({ courseId, titles }).catch((err) =>
            console.error('[Notification] notifyMaterialNew failed:', err)
        )

        return materials
    }

    async getMaterialsByCourse({ courseId, userId, userRole }) {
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

        return await Material.find({ courseId }).sort({ createdAt: -1 })
    }

    async updateMaterial({ courseId, materialId, title, userId, userRole }) {
        if (!mongoose.isValidObjectId(courseId) || !mongoose.isValidObjectId(materialId)) {
            throw createError(400, 'ID sai định dạng')
        }
        if (!title || title.trim().length === 0) throw createError(400, 'Tiêu đề không được để trống')
        
        title = sanitizeText(title.trim())

        const course = await Course.findById(courseId)
        if (!course) throw createError(404, 'Khóa học không tồn tại')

        if (userRole !== 'LECTURER' || course.lecturerId.toString() !== userId.toString()) {
            throw createError(403, 'Chỉ giảng viên phụ trách lớp mới được cập nhật')
        }

        const material = await Material.findById(materialId)
        if (!material) throw createError(404, 'Không tìm thấy tài liệu')
        if (material.courseId.toString() !== courseId.toString()) {
            throw createError(400, 'Tài liệu không thuộc khóa học này')
        }

        return await Material.findByIdAndUpdate(materialId, { title }, { new: true })
    }

    async deleteMaterial({ courseId, materialId, userId, userRole }) {
        if (!mongoose.isValidObjectId(courseId) || !mongoose.isValidObjectId(materialId)) {
            throw createError(400, 'ID sai định dạng')
        }

        const course = await Course.findById(courseId)
        if (!course) throw createError(404, 'Khóa học không tồn tại')
        
        if (userRole !== 'LECTURER' || course.lecturerId.toString() !== userId.toString()) {
            throw createError(403, 'Chỉ giảng viên phụ trách lớp mới được xóa')
        }

        const material = await Material.findById(materialId) 
        if (!material) throw createError(404, 'Tài liệu không tồn tại hoặc đã bị xóa')
        if (material.courseId.toString() !== courseId.toString()) {
            throw createError(400, 'Tài liệu này không thuộc về khóa học đã chỉ định')
        }

        if (material.publicId) {
            try {
                await cloudinary.uploader.destroy(material.publicId, { resource_type: 'raw' })
            } catch (err) {
                console.error('Lỗi khi xóa file trên Cloudinary:', err)
            }
        }

        await Material.findByIdAndDelete(materialId)
        return true
    }
}

export default new MaterialService()