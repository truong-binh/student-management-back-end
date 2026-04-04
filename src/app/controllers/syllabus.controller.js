import { syllabusService } from '../services/syllabus.service.js'
import Course from '@/models/course'
import User from '@/models/user'

// Check if user is lecturer of course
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

        console.log('[Syllabus Upload] courseId:', courseId, 'userId:', userId)
        console.log('[Syllabus Upload] files:', req.files?.length, 'body:', req.body)

        // Check permission - only lecturer of course
        const isLecturer = await isLecturerOfCourse(userId, courseId)
        if (!isLecturer) {
            return res.status(403).json({ success: false, message: 'Only course lecturer can upload syllabus' })
        }

        // Get file from multer
        const file = req.files?.[0]
        console.log('[Syllabus Upload] file:', file?.originalname, file?.path, file?.filename)
        
        if (!file) {
            return res.status(400).json({ success: false, message: 'No file provided' })
        }

        const syllabusData = {
            title: req.body.title || file.originalname,
            fileUrl: file.path,
            publicId: file.filename,
        }

        console.log('[Syllabus Upload] syllabusData:', syllabusData)
        const syllabus = await syllabusService.createSyllabus(courseId, syllabusData)
        res.status(201).json({ success: true, data: syllabus })
    } catch (error) {
        console.error('[Syllabus Upload] Error:', error)
        next(error)
    }
}

// [PATCH] /:courseId/syllabus (update)
export const updateSyllabus = async (req, res, next) => {
    try {
        const { courseId } = req.params
        const userId = req.user?.id

        // Check permission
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

        // Check permission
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
