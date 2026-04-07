import { syllabusService } from '../services/syllabus.service.js'
import Course from '@/models/course'
import User from '@/models/user'

// [GET] /:courseId/syllabus
export const getSyllabus = async (req, res, next) => {
    try {
        const { courseId } = req.params
        const userId = req.user?.id
        
        // Service checks if user is enrolled
        const syllabus = await syllabusService.getSyllabusByCourseId(courseId, userId)
        // Return empty object if not found (not 404)
        res.status(200).json({ success: true, data: syllabus || {} })
    } catch (error) {
        next(error)
    }
}

// [POST] /:courseId/syllabus (upload)
export const uploadSyllabus = async (req, res, next) => {
    try {
        const { courseId } = req.params
        const userId = req.user?.id
        const file = req.files?.[0]

        if (!file) {
            return res.status(400).json({ success: false, message: 'No file provided' })
        }

        const syllabusData = {
            title: req.body.title || file.originalname,
            fileUrl: file.path,
            publicId: file.filename,
        }

        // Service handles permission check
        const syllabus = await syllabusService.createSyllabus(courseId, userId, syllabusData)
        res.status(201).json({ success: true, data: syllabus })
    } catch (error) {
        next(error)
    }
}

// [PATCH] /:courseId/syllabus (update)
export const updateSyllabus = async (req, res, next) => {
    try {
        const { courseId } = req.params
        const userId = req.user?.id
        const file = req.files?.[0]

        const updateData = {}
        if (req.body.title) updateData.title = req.body.title
        if (file) {
            updateData.fileUrl = file.path
            updateData.publicId = file.filename
        }

        // Service handles permission check
        const syllabus = await syllabusService.updateSyllabus(courseId, userId, updateData)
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

        // Service handles permission check
        await syllabusService.deleteSyllabus(courseId, userId)
        res.status(200).json({ success: true, message: 'Syllabus deleted' })
    } catch (error) {
        next(error)
    }
}
