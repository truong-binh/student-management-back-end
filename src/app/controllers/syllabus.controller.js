import { syllabusService } from '../services/syllabus.service.js'
import Course from '@/models/course'
import { notifySyllabusNew } from '../services/notification.service'

const isLecturerOfCourse = async (userId, courseId) => {
    const course = await Course.findById(courseId)
    if (!course) return false
    return course.lecturerId.toString() === userId.toString()
}

// [GET] /:courseId/syllabus
export const getSyllabus = async (req, res, next) => {
    try {
        const { courseId } = req.params
        const syllabus = await syllabusService.getSyllabusByCourseId(courseId)
        res.status(200).json({ success: true, data: syllabus || {} })
    } catch (error) {
        next(error)
    }
}

// [POST] /:courseId/syllabus
export const uploadSyllabus = async (req, res, next) => {
    try {
        const { courseId } = req.params
        const userId = req.user?.id

        const isLecturer = await isLecturerOfCourse(userId, courseId)
        if (!isLecturer) {
            return res.status(403).json({ success: false, message: 'Only course lecturer can upload syllabus' })
        }

        const file = req.files?.[0]
        if (!file) {
            return res.status(400).json({ success: false, message: 'No file provided' })
        }

        const syllabusData = {
            title: req.body.title || file.originalname,
            fileUrl: file.path,
            publicId: file.filename,
        }

        // createSyllabus tự xử lý: nếu đã có thì update, chưa có thì create
        const existingBefore = await syllabusService.getSyllabusByCourseId(courseId)
        const isUpdate = !!existingBefore

        const syllabus = await syllabusService.createSyllabus(courseId, syllabusData)

        // 👇 Thông báo SV (fire-and-forget)
        notifySyllabusNew({ courseId, isUpdate }).catch((err) =>
            console.error('[Notification] notifySyllabusNew failed:', err)
        )

        res.status(201).json({ success: true, data: syllabus })
    } catch (error) {
        next(error)
    }
}

// [PATCH] /:courseId/syllabus
export const updateSyllabus = async (req, res, next) => {
    try {
        const { courseId } = req.params
        const userId = req.user?.id

        const isLecturer = await isLecturerOfCourse(userId, courseId)
        if (!isLecturer) {
            return res.status(403).json({ success: false, message: 'Only course lecturer can update syllabus' })
        }

        const file = req.files?.[0]
        const updateData = {}
        if (req.body.title) updateData.title = req.body.title
        if (file) {
            updateData.fileUrl = file.path
            updateData.publicId = file.filename
        }

        const syllabus = await syllabusService.updateSyllabus(courseId, updateData)

        notifySyllabusNew({ courseId, isUpdate: true }).catch((err) =>
            console.error('[Notification] notifySyllabusNew failed:', err)
        )

        res.status(200).json({ success: true, data: syllabus })
    } catch (error) {
        next(error)
    }
}

// [DELETE] /:courseId/syllabus
export const deleteSyllabus = async (req, res, next) => {
    try {
        const { courseId } = req.params
        const userId = req.user?.id

        const isLecturer = await isLecturerOfCourse(userId, courseId)
        if (!isLecturer) {
            return res.status(403).json({ success: false, message: 'Only course lecturer can delete syllabus' })
        }

        await syllabusService.deleteSyllabus(courseId)
        res.status(200).json({ success: true, message: 'Syllabus deleted' })
    } catch (error) {
        next(error)
    }
}