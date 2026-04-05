import { announcementService } from '../services/announcement.service.js'
import { notifyAnnouncementNew } from '../services/notification.service'

export const createAnnouncement = async (req, res) => {
    try {
        const { courseId } = req.params
        const { content } = req.body
        const createdBy = req.user.id

        if (!content) {
            return res.status(400).json({ success: false, message: 'Nội dung không được để trống' })
        }

        const newAnnouncement = await announcementService.createAnnouncement({
            courseId,
            content,
            createdBy,
        })

        notifyAnnouncementNew({ courseId, content }).catch((err) =>
            console.error('[Notification] notifyAnnouncementNew failed:', err)
        )

        res.status(201).json({ success: true, data: newAnnouncement })
    } catch (error) {
        res.status(500).json({ success: false, message: error.message })
    }
}

export const getAnnouncements = async (req, res) => {
    try {
        const { courseId } = req.params
        const announcements = await announcementService.getAnnouncementsByCourseId(courseId)
        res.status(200).json({ success: true, data: announcements })
    } catch (error) {
        res.status(500).json({ success: false, message: error.message })
    }
}

export const deleteAnnouncement = async (req, res) => {
    try {
        const { annoId } = req.params
        const deletedAnno = await announcementService.deleteAnnouncement(annoId)

        if (!deletedAnno) {
            return res.status(404).json({ success: false, message: 'Không tìm thấy thông báo' })
        }

        res.status(200).json({ success: true, message: 'Đã xóa thông báo thành công' })
    } catch (error) {
        res.status(500).json({ success: false, message: error.message })
    }
}