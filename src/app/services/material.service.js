import Material from '../../models/material.js'
import cloudinary from '../../configs/cloudinary.js'

const createMaterial = async (data) => {
    return await Material.create(data)
}

const getMaterialsByCourseId = async (courseId) => {
    return await Material.find({ courseId }).sort({ createdAt: -1 })
}

const getMaterialById = async (materialId) => {
    return await Material.findById(materialId)
}

const updateMaterial = async (materialId, updateData) => {
    return await Material.findByIdAndUpdate(materialId, updateData, { new: true })
}

// Xóa tài liệu (Xóa trên Cloudinary trước, xóa DB sau)
const deleteMaterial = async (materialId) => {
    const material = await Material.findById(materialId)
    
    if (!material) {
        throw new Error('Không tìm thấy tài liệu này')
    }

    // Xóa file vật lý trên Cloudinary nếu tồn tại publicId
    if (material.publicId) {
        try {
            // Lưu ý: Phải có resource_type: 'raw' để xóa các file document/code
            await cloudinary.uploader.destroy(material.publicId, { resource_type: 'raw' })
        } catch (cloudinaryError) {
            // Ghi log lỗi Cloudinary nhưng KHÔNG throw error để luồng vẫn đi tiếp 
            // và xóa bản ghi rác trong MongoDB
            console.error('Lỗi khi xóa file trên Cloudinary:', cloudinaryError)
        }
    }

    return await Material.findByIdAndDelete(materialId)
}

export const materialService = {
    createMaterial,
    getMaterialsByCourseId,
    getMaterialById,
    updateMaterial,
    deleteMaterial,
}