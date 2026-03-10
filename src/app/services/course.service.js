import Course from '@/models/course'
import { abort } from '@/utils/helpers'

export const createCourseService = async (data) => {
    const { courseCode, courseName, semester, credits, lecturerId } = data

    if (!courseCode || !courseName) {
        abort(400, 'Vui lòng nhập mã khóa học và tên khóa học')
    }

  
    const existingCourse = await Course.findOne({ courseCode })
    if (existingCourse) {
        abort(409, 'Mã khóa học này đã tồn tại')
    }
    
    const course = await Course.create({
        courseCode,
        courseName,
        semester,
        credits,
        lecturerId
    })

    return course
}

export const getAllCoursesService = async () => {
    const courses = await Course.find().populate('lecturerId', 'fullName email userCode')
    return courses
}

export const getCourseByIdService = async (id) => {
    const course = await Course.findById(id).populate('lecturerId', 'fullName email userCode')
    if (!course) {
        abort(404, 'Không tìm thấy khóa học')
    }
    return course
}

export const updateCourseService = async (id, updateData) => {
    const course = await Course.findById(id)
    if (!course) {
        abort(404, 'Không tìm thấy khóa học để cập nhật')
    }

    // Cập nhật dữ liệu
    const updatedCourse = await Course.findByIdAndUpdate(
        id, 
        updateData, 
        { new: true, runValidators: true }
    ).populate('lecturer', 'fullName email userCode')

    return updatedCourse
}

export const deleteCourseService = async (id) => {
    const course = await Course.findById(id)
    if (!course) {
        abort(404, 'Không tìm thấy khóa học để xóa')
    }


    await Course.findByIdAndDelete(id)
    return true
}