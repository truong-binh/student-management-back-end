import announcementService from '../services/announcement.service.js'

class AnnouncementController {
    async createAnnouncement(req, res, next) {
        try {
            const { courseId } = req.params
            const { content } = req.body
            const userId = req.user.id
            const userRole = req.user.role?.toUpperCase()

            const result = await announcementService.createAnnouncement({
                courseId,
                content,
                userId,
                userRole
            })

            res.status(201).json({
                success: true,
                message: 'Tạo thông báo thành công',
                data: result
            })
        } catch (error) {
            next(error)
        }
    }

    async getAnnouncements(req, res, next) {
        try {
            const { courseId } = req.params
            const userId = req.user.id
            const userRole = req.user.role?.toUpperCase()

            const result = await announcementService.getAnnouncementsByCourse({
                courseId,
                userId,
                userRole
            })

            res.json({
                success: true,
                message: 'Lấy danh sách thông báo thành công',
                data: result
            })
        } catch (error) {
            next(error)
        }
    }

    async deleteAnnouncement(req, res, next) {
        try {
            const { courseId, annoId } = req.params
            const userId = req.user.id
            const userRole = req.user.role?.toUpperCase()

            await announcementService.deleteAnnouncement({
                courseId,
                annoId,
                userId,
                userRole
            })

            res.json({
                success: true,
                message: 'Đã xóa thông báo thành công'
            })
        } catch (error) {
            next(error)
        }
    }
}

export default new AnnouncementController()