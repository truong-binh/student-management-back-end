import {
    getAssignmentsByCourseService,
    createAssignmentService,
    getAssignmentByIdService,
    updateAssignmentService,
    deleteAssignmentService
} from '@/app/services/assignment.service'

// Hàm dùng chung để chặn quyền: Chỉ Giảng viên mới qua được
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

export const getAssignmentsByCourse = async (req, res) => {
    // Lấy danh sách thì cả LECTURER và STUDENT đều xem được
    const { courseId } = req.params
    const result = await getAssignmentsByCourseService(courseId, req.user)

    return res.status(200).json({
        status: 200,
        success: true,
        message: 'Lấy danh sách bài tập thành công',
        data: result
    })
}

export const createAssignment = async (req, res) => {
    // 1. Chặn quyền: Phải là Giảng viên
    if (!checkLecturerRole(req, res)) return

    // 2. Lấy ID khóa học từ URL và ID giảng viên đang đăng nhập từ Token
    const { courseId } = req.params
    const lecturerId = req.user.id || req.user._id

    const assignmentData = { ...req.body }
    if (req.file && req.file.path) {
        assignmentData.fileUrl = req.file.path
    }

    // 3. Truyền xuống Service để kiểm tra quyền "Chủ sở hữu khóa học" và Lưu DB
    const result = await createAssignmentService(courseId, lecturerId, assignmentData)

    return res.status(201).json({
        status: 201,
        success: true,
        message: 'Tạo bài tập thành công',
        data: result
    })
}

export const getAssignmentById = async (req, res) => {
    const { id } = req.params
    const result = await getAssignmentByIdService(id, req.user)

    return res.status(200).json({
        status: 200,
        success: true,
        message: 'Lấy thông tin bài tập thành công',
        data: result
    })
}

export const updateAssignment = async (req, res) => {
    if (!checkLecturerRole(req, res)) return

    const { id } = req.params
    const lecturerId = req.user.id || req.user._id

    const updateData = { ...req.body }
    if (req.file && req.file.path) {
        updateData.fileUrl = req.file.path
    }

    const result = await updateAssignmentService(id, lecturerId, updateData)

    return res.status(200).json({
        status: 200,
        success: true,
        message: 'Cập nhật bài tập thành công',
        data: result
    })
}

export const deleteAssignment = async (req, res) => {
    if (!checkLecturerRole(req, res)) return

    const { id } = req.params
    const lecturerId = req.user.id || req.user._id

    await deleteAssignmentService(id, lecturerId)

    return res.status(200).json({
        status: 200,
        success: true,
        message: 'Xóa bài tập thành công'
    })
}