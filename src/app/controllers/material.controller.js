import materialService from '../services/material.service.js'

class MaterialController {
    async uploadMaterials(req, res, next) {
        try {
            const { courseId } = req.params
            const { title } = req.body
            const files = req.files
            const userId = req.user.id
            const userRole = req.user.role?.toUpperCase()

            const result = await materialService.uploadMaterials({
                courseId,
                title,
                files,
                userId,
                userRole
            })

            res.status(201).json({
                success: true,
                message: 'Tải tài liệu lên thành công',
                data: result
            })
        } catch (error) {
            next(error)
        }
    }

    async getMaterials(req, res, next) {
        try {
            const { courseId } = req.params
            const userId = req.user.id
            const userRole = req.user.role?.toUpperCase()

            const result = await materialService.getMaterialsByCourse({
                courseId,
                userId,
                userRole
            })

            res.json({
                success: true,
                message: 'Lấy danh sách tài liệu thành công',
                data: result
            })
        } catch (error) {
            next(error)
        }
    }

    async updateMaterial(req, res, next) {
        try {
            const { courseId, materialId } = req.params
            const { title } = req.body
            const userId = req.user.id
            const userRole = req.user.role?.toUpperCase()

            const result = await materialService.updateMaterial({
                courseId,
                materialId,
                title,
                userId,
                userRole
            })

            res.json({
                success: true,
                message: 'Cập nhật tiêu đề thành công',
                data: result
            })
        } catch (error) {
            next(error)
        }
    }

    async deleteMaterial(req, res, next) {
        try {
            const { courseId, materialId } = req.params
            const userId = req.user.id
            const userRole = req.user.role?.toUpperCase()

            await materialService.deleteMaterial({
                courseId,
                materialId,
                userId,
                userRole
            })

            res.json({
                success: true,
                message: 'Đã xóa tài liệu thành công'
            })
        } catch (error) {
            next(error)
        }
    }
}

export default new MaterialController()