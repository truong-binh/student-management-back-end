import multer from 'multer'
import { CloudinaryStorage } from 'multer-storage-cloudinary'
import cloudinary from '../../configs/cloudinary'

const ALLOWED_EXTENSIONS = [
    'pdf', 'doc', 'docx',
    'txt', 'md', 'json',
    'js', 'ts', 'tsx',
    'java', 'c', 'cpp', 'py',
]

// Bỏ dấu tiếng Việt và ký tự đặc biệt
function normalizeFilename(filename) {
    return filename
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')  // bỏ dấu
        .replace(/đ/g, 'd').replace(/Đ/g, 'D')
        .replace(/[^a-zA-Z0-9._-]/g, '_') // thay ký tự lạ bằng _
        .replace(/_+/g, '_')              // gộp nhiều _ liên tiếp
}

const storage = new CloudinaryStorage({
    cloudinary,
    params: (req, file) => {
        const ext = file.originalname.split('.').pop().toLowerCase()
        const nameWithoutExt = file.originalname.replace(/\.[^/.]+$/, '')
        const normalized = normalizeFilename(nameWithoutExt)

        return {
            folder: 'submissions',
            resource_type: 'raw',
            public_id: `${Date.now()}_${normalized}`,
            use_filename: false,
            unique_filename: false,
            format: ext,   // ← Cloudinary tự append .pdf vào URL
        }
    },
})

const fileFilter = (req, file, cb) => {
    const ext = file.originalname.split('.').pop().toLowerCase()
    if (ALLOWED_EXTENSIONS.includes(ext)) {
        cb(null, true)
    } else {
        cb(new Error(`Định dạng file .${ext} không được hỗ trợ`), false)
    }
}

const upload = multer({
    storage,
    limits: { fileSize: 50 * 1024 * 1024 },
    fileFilter,
})

export default upload