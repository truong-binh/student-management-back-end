// src/app/controllers/course.controller.js
import {
    createCourseService,
    getAllCoursesService,
    getCourseByIdService,
    updateCourseService,
    deleteCourseService
} from '../services/course.service'

// Hàm tự động check quyền LECTURER (Thay thế cho middleware bị lỗi)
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
    // 🎯 Truyền thêm req.user xuống Service để phân quyền xem
    const result = await getAllCoursesService(req.query, req.user)

    return res.status(200).json({
        status: 200,
        success: true,
        message: 'Lấy danh sách khóa học thành công',
        data: result
    })
}

export const getCourseById = async (req, res) => {
    // 🎯 Truyền thêm req.user xuống Service để phân quyền xem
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

    // 🎯 Chặn: Giảng viên chỉ sửa được môn của mình (Truyền thêm user)
    const result = await updateCourseService(req.params.id, req.body, req.user)

    return res.status(200).json({
        status: 200,
        success: true,
        message: 'Cập nhật khóa học thành công',
        data: result
    })
}

export const deleteCourse = async (req, res) => {
    if (!checkLecturerRole(req, res)) return

    // 🎯 Chặn: Giảng viên chỉ xóa được môn của mình (Truyền thêm user)
    await deleteCourseService(req.params.id, req.user)

    return res.status(200).json({
        status: 200,
        success: true,
        message: 'Xóa khóa học thành công'
    })
}