import {
    createCourseService,
    getAllCoursesService,
    getCourseByIdService,
    updateCourseService,
    deleteCourseService
} from '../services/course.service'

export const createCourse = async (req, res) => {
    // Tự động gán người tạo (lecturer) là user đang đăng nhập
    const courseData = {
        ...req.body,
        lecturerId: req.user.id 
    }

    const result = await createCourseService(courseData)

    return res.status(201).json({
        success: true,
        message: 'Tạo khóa học thành công',
        data: result
    })
}

export const getAllCourses = async (req, res) => {
    const result = await getAllCoursesService()

    return res.status(200).json({
        success: true,
        message: 'Lấy danh sách khóa học thành công',
        data: result
    })
}

export const getCourseById = async (req, res) => {
    const { id } = req.params

    const result = await getCourseByIdService(id)

    return res.status(200).json({
        success: true,
        message: 'Lấy thông tin khóa học thành công',
        data: result
    })
}

export const updateCourse = async (req, res) => {
    const { id } = req.params

    const result = await updateCourseService(id, req.body)

    return res.status(200).json({
        success: true,
        message: 'Cập nhật khóa học thành công',
        data: result
    })
}

export const deleteCourse = async (req, res) => {
    const { id } = req.params

    await deleteCourseService(id)

    return res.status(200).json({
        success: true,
        message: 'Xóa khóa học thành công'
    })
}