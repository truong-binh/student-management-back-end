import {
    getNotificationsService,
    markAsReadService,
    markAllAsReadService,
    deleteNotificationService,
} from '../services/notification.service'

class NotificationController {
    /**
     * GET /api/notifications
     * Lấy danh sách thông báo của user đang đăng nhập
     * Query: ?page=1&limit=20&type=ASSIGNMENT_NEW&isRead=false
     */
    async getList(req, res, next) {
        try {
            const userId = req.user.id
            const result = await getNotificationsService(userId, req.query)
            res.json({
                success: true,
                message: 'Lấy danh sách thông báo thành công',
                data: result,
            })
        } catch (error) {
            next(error)
        }
    }

    /**
     * PATCH /api/notifications/:id/read
     * Đánh dấu một thông báo đã đọc
     */
    async markAsRead(req, res, next) {
        try {
            const { id } = req.params
            const userId = req.user.id
            const notification = await markAsReadService(id, userId)
            res.json({
                success: true,
                message: 'Đã đánh dấu thông báo là đã đọc',
                data: notification,
            })
        } catch (error) {
            next(error)
        }
    }

    /**
     * PATCH /api/notifications/read-all
     * Đánh dấu tất cả thông báo của user là đã đọc
     */
    async markAllAsRead(req, res, next) {
        try {
            const userId = req.user.id
            const result = await markAllAsReadService(userId)
            res.json({
                success: true,
                message: `Đã đánh dấu ${result.modifiedCount} thông báo là đã đọc`,
                data: result,
            })
        } catch (error) {
            next(error)
        }
    }

    /**
     * DELETE /api/notifications/:id
     * Xóa một thông báo
     */
    async remove(req, res, next) {
        try {
            const { id } = req.params
            const userId = req.user.id
            const result = await deleteNotificationService(id, userId)
            res.json({
                success: true,
                message: 'Đã xóa thông báo',
                data: result,
            })
        } catch (error) {
            next(error)
        }
    }
}

export default new NotificationController()