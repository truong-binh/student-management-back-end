import Material from '../../models/material.js'
import cloudinary from '../../configs/cloudinary.js'

// Lưu thông tin tài liệu mới vào DB (sau khi đã upload lên Cloudinary ở middleware)
const createMaterial = async (data) => {
    return await Material.create(data)
}

// Lấy danh sách tài liệu của 1 lớp học (mới nhất lên đầu)
const getMaterialsByCourseId = async (courseId) => {
    return await Material.find({ courseId }).sort({ createdAt: -1 })
}

// Cập nhật tài liệu (Thường thì chỉ update Tiêu đề - title)
const updateMaterial = async (materialId, updateData) => {
    return await Material.findByIdAndUpdate(materialId, updateData, { new: true })
}

// Xóa tài liệu (Xóa trên Cloudinary trước, xóa DB sau)
const deleteMaterial = async (materialId) => {
    // 1. Tìm tài liệu để lấy publicId
    const material = await Material.findById(materialId)
    if (!material) {
        throw new Error('Không tìm thấy tài liệu này')
    }

    // 2. Xóa file vật lý trên Cloudinary
    // Nhớ phải có resource_type: 'raw' để xóa đúng loại file document/code
    if (material.publicId) {
        await cloudinary.uploader.destroy(material.publicId, { resource_type: 'raw' })
    }

    // 3. Xóa bản ghi trong Database
    return await Material.findByIdAndDelete(materialId)
}

export const materialService = {
    createMaterial,
    getMaterialsByCourseId,
    updateMaterial,
    deleteMaterial,
}