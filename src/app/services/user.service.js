import bcrypt from 'bcrypt'
import User from '@/models/user'
import { abort } from '@/utils/helpers'

export const listUsers = async (query = {}) => {
    const users = await User.find(query).select('-password')
    return users
}

export const getUserById = async (id) => {
    const user = await User.findById(id).select('-password')
    if (!user) abort(404, 'Người dùng không tồn tại')
    return user
}

// export const createUser = async (data) => {
//     const { userCode, userCodeYear, email, password, fullName, role } = data

//     if (!userCode || !email || !password || !fullName || !role) {
//         abort(400, 'Thiếu thông tin tạo người dùng')
//     }

//     const existingEmail = await User.findOne({ email })
//     if (existingEmail) abort(409, 'Email đã tồn tại')

//     const existingUserCode = await User.findOne({ userCode })
//     if (existingUserCode) abort(409, 'Mã người dùng đã tồn tại')

//     const hashed = await bcrypt.hash(password, 10)

//     const created = await User.create({
//         userCode,
//         userCodeYear,
//         email,
//         password: hashed,
//         fullName,
//         role,
//         status: 'ACTIVE',
//         emailVerified: true,
//     })

//     const result = created.toObject()
//     delete result.password
//     return result
// }

export const updateUser = async (id, data) => {
    const update = { ...data }

    if (update.password) {
        update.password = await bcrypt.hash(update.password, 10)
    }

    const user = await User.findByIdAndUpdate(id, update, { new: true }).select('-password')
    if (!user) abort(404, 'Người dùng không tồn tại')
    return user
}

export const updateUserRole = async (id,role) => {

    if (!['STUDENT', 'LECTURER'].includes(role)) abort(400, 'Role không hợp lệ')
    const user = await User.findById(id)
    if (!user) abort(404, 'Người dùng không tồn tại')
    if(user.role === 'LECTURER') abort(403, 'Không thể thay đổi trạng thái của LECTURER')
    user.role = role
    await user.save()
    const result = user.toObject()
    delete result.password
    return result
}


export const updateUserStatus = async (id, status) => {

    if (!['ACTIVE', 'INACTIVE'].includes(status)) abort(400, 'Trạng thái không hợp lệ')
    const user = await User.findById(id)
    if (!user) abort(404, 'Người dùng không tồn tại')
    if(user.role === 'LECTURER') abort(403, 'Không thể thay đổi trạng thái của LECTURER')
    user.status = status
    await user.save()
    const result = user.toObject()
    delete result.password
    return result
}

export default {
    listUsers,
    getUserById,
    // createUser,
    updateUserRole,
    updateUser,
    updateUserStatus,
}
