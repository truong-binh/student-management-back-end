
import {
    createCourseService,
    getAllCoursesService,
    getCourseByIdService,
    updateCourseService,
    updateGradeConfigService,
    deleteCourseService
} from '../services/course.service'

const checkLecturerRole = (req, res) => {
    const role = req.user?.role?.toUpperCase()
    if (role !== 'LECTURER') {
        res.status(403).json({
            success: false,
            message: 'Bạn không có quyền thực hiện thao tác này'
        })
        return false
    }
    return true
}

export const createCourse = async (req, res) => {
    if (!checkLecturerRole(req, res)) return

    const result = await createCourseService({
        ...req.body,
        lecturerId: req.user._id || req.user.id
    })

    return res.status(201).json({
        status: 201, 
        success: true,
        message: 'Tạo khóa học thành công',
        data: result
    })
}

export const getAllCourses = async (req, res) => {
    const result = await getAllCoursesService(req.query, req.user)

    return res.status(200).json({
        status: 200,
        success: true,
        message: 'Lấy danh sách khóa học thành công',
        data: result
    })
}

export const getCourseById = async (req, res) => {
    const result = await getCourseByIdService(req.params.id, req.user)

    return res.status(200).json({
        status: 200,
        success: true,
        message: 'Lấy thông tin khóa học thành công',
        data: result
    })
}

export const updateCourse = async (req, res) => {
    if (!checkLecturerRole(req, res)) return

    const result = await updateCourseService(req.params.id, req.body, req.user)

    return res.status(200).json({
        status: 200,
        success: true,
        message: 'Cập nhật khóa học thành công',
        data: result
    })
}

export const updateGradeConfig = async (req, res, next) => {
    try {
        const { courseId } = req.params
        const { gradeComponents } = req.body
        const lecturerId = req.user.id || req.user._id

        const result = await updateGradeConfigService(courseId, lecturerId, gradeComponents)

        res.status(200).json({
            success: true,
            message: 'Cập nhật cấu trúc điểm thành công',
            data: result.gradeComponents
        })
    } catch (error) {
        next(error)
    }
}

export const deleteCourse = async (req, res) => {
    if (!checkLecturerRole(req, res)) return

    await deleteCourseService(req.params.id, req.user)

    return res.status(200).json({
        status: 200,
        success: true,
        message: 'Xóa khóa học thành công'
    })
}