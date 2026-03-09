import {
    createCourseService,
    getAllCoursesService,
    getCourseByIdService,
    updateCourseService,
    deleteCourseService
} from '../services/course.service'

// Hàm tự động check quyền LECTURER (Thay thế cho middleware bị lỗi)
const checkLecturerRole = (err, req, res) => {
    const role = req.user?.role?.toUpperCase()
    
    if (role !== 'LECTURER') {
        res.status(403).json({
            success: false,
            message: 'Bạn không có quyền thực hiện thao tác này'
        })
        return false // Báo hiệu là không có quyền
    }
    return true // Có quyền đi tiếp
}

export const createCourse = async (req, res) => {
    // Nếu hàm check trả về false -> Dừng ngay lập tức
    if (!checkLecturerRole(req, res)) return

    const result = await createCourseService({
        ...req.body,
        lecturerId: req.user.id
    })

    return res.status(201).json({
        status: 201, // Bổ sung status vào body theo ý Tester
        success: true,
        message: 'Tạo khóa học thành công',
        data: result
    })
}

export const getAllCourses = async (req, res) => {
    const result = await getAllCoursesService(req.query)

    return res.status(200).json({
        status: 200,
        success: true,
        message: 'Lấy danh sách khóa học thành công',
        data: result
    })
}

export const getCourseById = async (req, res) => {
    const result = await getCourseByIdService(req.params.id)

    return res.status(200).json({
        status: 200,
        success: true,
        message: 'Lấy thông tin khóa học thành công',
        data: result
    })
}

export const updateCourse = async (req, res) => {
    if (!checkLecturerRole(req, res)) return

    const result = await updateCourseService(req.params.id, req.body)

    return res.status(200).json({
        status: 200,
        success: true,
        message: 'Cập nhật khóa học thành công',
        data: result
    })
}

export const deleteCourse = async (req, res) => {
    //if (!checkLecturerRole(req, res)) return

    await deleteCourseService(req.params.id)

    return res.status(200).json({
        status: 200,
        success: true,
        message: 'Xóa khóa học thành công'
    })
}