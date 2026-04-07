import Announcement from '../../models/announcement.js'

const createAnnouncement = async (data) => {
    return await Announcement.create(data)
}

const getAnnouncementsByCourseId = async (courseId) => {
    return await Announcement.find({ courseId })
        .sort({ createdAt: -1 })
        .populate('createdBy', 'name avatar')
}

const getAnnouncementById = async (annoId) => {
    return await Announcement.findById(annoId)
}


const deleteAnnouncement = async (annoId) => {
    return await Announcement.findByIdAndDelete(annoId)
}

export const announcementService = {
    createAnnouncement,
    getAnnouncementsByCourseId,
    getAnnouncementById,
    deleteAnnouncement,
}