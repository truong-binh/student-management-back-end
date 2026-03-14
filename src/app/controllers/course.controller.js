import {
    createCourseService,
    getAllCoursesService,
    getCourseByIdService,
    updateCourseService,
    deleteCourseService
} from '../services/course.service'
//
// Hàm tự động check quyền LECTURER (Thay thế cho middleware bị lỗi)
// BẮT BUỘC PHẢI CÓ ĐỦ (req, res)
const checkLecturerRole = (req, res) => {
    const role = req.user?.role?.toUpperCase()
    if (role !== 'LECTURER') {
        // Nếu hàm không nhận được res, dòng res.status này sẽ sập ngay!
        res.status(403).json({
            success: false,
            message: 'Bạn không có quyền thực hiện thao tác này'
        })
        return false
    }
    return true
}

export const createCourse = async (req, res) => {
    // Nếu hàm check trả về false -> Dừng ngay lập tức
    // Đảm bảo bạn có truyền đủ (req, res) vào trong ngoặc tròn nhé!
    // Rất nhiều người hay viết nhầm thành checkLecturerRole(req)
    if (!checkLecturerRole(req, res)) return

    const result = await createCourseService({
        ...req.body,
        lecturerId: req.user._id || req.user.id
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