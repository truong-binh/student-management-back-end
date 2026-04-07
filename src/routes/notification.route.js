import { Router } from 'express'
import notificationController from '../app/controllers/notification.controller'
import { authMiddleware } from '../app/middleware/auth.middleware'

const notificationRoute = Router()

// Tất cả route đều yêu cầu đăng nhập
// Không cần phân role vì mỗi user chỉ xem được thông báo của chính mình (filter theo req.user.id trong service)

// GET    /api/notifications             — lấy danh sách (có phân trang, filter)
notificationRoute.get('/', authMiddleware, notificationController.getList)

// PATCH  /api/notifications/read-all   — đánh dấu tất cả đã đọc (phải đặt TRƯỚC /:id)
notificationRoute.patch('/read-all', authMiddleware, notificationController.markAllAsRead)

// PATCH  /api/notifications/:id/read   — đánh dấu một thông báo đã đọc
notificationRoute.patch('/:id/read', authMiddleware, notificationController.markAsRead)

// DELETE /api/notifications/:id        — xóa thông báo
notificationRoute.delete('/:id', authMiddleware, notificationController.remove)

export default notificationRoute