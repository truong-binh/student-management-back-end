import { materialService } from '../services/material.service.js'
import { notifyMaterialNew } from '../services/notification.service'

// [POST] /:courseId/materials
export const uploadMaterials = async (req, res) => {
    try {
        const { courseId } = req.params
        const { title } = req.body
        const files = req.files

        if (!files || files.length === 0) {
            return res.status(400).json({ success: false, message: 'Vui lòng đính kèm ít nhất một tệp' })
        }

        const materials = []
        const titles = []

        for (const file of files) {
            const ext = file.originalname.split('.').pop().toLowerCase()
            const materialTitle = title || file.originalname

            const materialData = {
                courseId,
                title: materialTitle,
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
        const { title } = req.body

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
        await materialService.deleteMaterial(materialId)
        res.status(200).json({ success: true, message: 'Đã xóa tài liệu thành công' })
    } catch (error) {
        res.status(500).json({ success: false, message: error.message })
    }
}