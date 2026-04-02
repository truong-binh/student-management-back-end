import { materialService } from '../services/material.service.js'

// [POST] /:courseId/materials
export const uploadMaterials = async (req, res) => {
    try {
        const { courseId } = req.params
        const { title } = req.body // Tiêu đề tài liệu
        
        // Nhận mảng files từ upload.array('attachments') middleware
        const files = req.files

        if (!files || files.length === 0) {
            return res.status(400).json({ success: false, message: 'Vui lòng đính kèm ít nhất một tệp' })
        }

        const materials = []
        
        // Lặp qua từng file để lưu vào database
        for (const file of files) {
            const ext = file.originalname.split('.').pop().toLowerCase()
            
            const materialData = {
                courseId,
                title: title || file.originalname, // Nếu không truyền title, lấy tên gốc làm title
                fileUrl: file.path,                // URL do Cloudinary trả về
                publicId: file.filename,           // public_id của Cloudinary (để xóa sau này)
                type: ext,                         // Định dạng: pdf, docx...
            }
            
            const newMaterial = await materialService.createMaterial(materialData)
            materials.push(newMaterial)
        }

        res.status(201).json({ success: true, data: materials })
    } catch (error) {
        res.status(500).json({ success: false, message: error.message })
    }
}

// [GET] /:courseId/materials
export const getMaterials = async (req, res) => {
    try {
        const { courseId } = req.params
        const materials = await materialService.getMaterialsByCourseId(courseId)
        
        res.status(200).json({ success: true, data: materials })
    } catch (error) {
        res.status(500).json({ success: false, message: error.message })
    }
}

// [PATCH] /materials/:materialId
export const updateMaterial = async (req, res) => {
    try {
        const { materialId } = req.params
        const { title } = req.body // Chỉ cho phép sửa tiêu đề

        const updatedMaterial = await materialService.updateMaterial(materialId, { title })
        
        if (!updatedMaterial) {
            return res.status(404).json({ success: false, message: 'Không tìm thấy tài liệu' })
        }

        res.status(200).json({ success: true, data: updatedMaterial })
    } catch (error) {
        res.status(500).json({ success: false, message: error.message })
    }
}

// [DELETE] /materials/:materialId
export const deleteMaterial = async (req, res) => {
    try {
        const { materialId } = req.params
        
        // Gọi service xóa (đã bao gồm bước xóa trên Cloudinary)
        await materialService.deleteMaterial(materialId)

        res.status(200).json({ success: true, message: 'Đã xóa tài liệu thành công' })
    } catch (error) {
        res.status(500).json({ success: false, message: error.message })
    }
}