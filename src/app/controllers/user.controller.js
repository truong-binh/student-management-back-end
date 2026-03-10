import {
    listUsers,
    getUserById,
    // createUser,
    updateUserRole,
    updateUser,
    updateUserStatus,
} from '../services/user.service'

export const getList = async (req, res) => {
    const users = await listUsers(req.query)
    return res.json({ success: true, data: users })
}

export const getById = async (req, res) => {
    const { id } = req.params
    const user = await getUserById(id)
    return res.json({ success: true, data: user })
}

// export const create = async (req, res) => {
//     const created = await createUser(req.body)
//     return res.status(201).json({ success: true, data: created })
// }

export const update = async (req, res) => {
    const { id } = req.params
    const updated = await updateUser(id, req.body)
    return res.json({ success: true, data: updated })
}

export const updateRole = async (req, res) => {
    const { id } = req.params
    const { role } = req.body
    const updated = await updateUserRole(id, role)
    return res.json({ success: true, data: updated })
}


export const updateStatus = async (req, res) => {
    const { id } = req.params
    const { status } = req.body
    const updated = await updateUserStatus(id, status)
    return res.json({ success: true, data: updated })
}
