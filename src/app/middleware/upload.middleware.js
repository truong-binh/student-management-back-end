import multer from 'multer'
import { CloudinaryStorage } from 'multer-storage-cloudinary'
import cloudinary from '../../configs/cloudinary'

const storage = new CloudinaryStorage({
    cloudinary,
    params: {
        folder: 'submissions',
        resource_type: 'raw', // lưu file nhị phân (pdf, doc, code, zip, ...)
        allowed_formats: [
            'pdf',
            'doc', 'docx',
            'zip', 'rar',
            'txt',
            'js', 'ts', 'tsx',
            'java', 'c', 'cpp', 'py'
        ],
    },
})

const upload = multer({ storage, limits: {
    fileSize: 5 * 1024 * 1024
} })

export default upload