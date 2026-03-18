import XLSX from 'xlsx'
import ExcelJS from 'exceljs'

/**
 * Đọc file Excel và trả về mảng dữ liệu
 * @param {Buffer} fileBuffer - Buffer của file Excel
 * @returns {Array} Mảng dữ liệu từ sheet đầu tiên
 */
export const readExcelFile = (fileBuffer) => {
    try {
        // Đọc workbook từ buffer
        const workbook = XLSX.read(fileBuffer, { type: 'buffer' })
        
        // Lấy sheet đầu tiên
        const sheetName = workbook.SheetNames[0]
        const worksheet = workbook.Sheets[sheetName]
        
        // Convert sheet thành mảng JSON
        const data = XLSX.utils.sheet_to_json(worksheet)
        
        return data
    } catch (error) {
        throw new Error(`Lỗi đọc file Excel: ${error.message}`)
    }
}

/**
 * Tạo file Excel từ mảng dữ liệu và trả về Buffer
 * @param {Array} data - Mảng dữ liệu
 * @param {String} fileName - Tên file
 * @param {Array} columns - Cấu hình cột (tùy chọn)
 * @returns {Promise<Buffer>} Buffer của file Excel
 */
export const createExcelFile = async (data, fileName = 'export', columns = null) => {
    try {
        const workbook = new ExcelJS.Workbook()
        const worksheet = workbook.addWorksheet('Sheet1')

        // Nếu có cấu hình cột, sử dụng nó
        if (columns && columns.length > 0) {
            worksheet.columns = columns
        } else if (data.length > 0) {
            // Tự động tạo cột từ keys của object đầu tiên
            const keys = Object.keys(data[0])
            worksheet.columns = keys.map(key => ({
                header: key,
                key: key,
                width: 15
            }))
        }

        // Thêm dữ liệu vào worksheet
        data.forEach(row => {
            worksheet.addRow(row)
        })

        // Style header (bold, background color)
        worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } }
        worksheet.getRow(1).fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FF4472C4' }
        }

        // Tạo buffer
        const buffer = await workbook.xlsx.writeBuffer()
        
        return buffer
    } catch (error) {
        throw new Error(`Lỗi tạo file Excel: ${error.message}`)
    }
}

/**
 * Validate dữ liệu Excel
 * @param {Array} data - Mảng dữ liệu
 * @param {Array} requiredColumns - Tên cột bắt buộc
 * @returns {Object} { valid: boolean, errors: Array }
 */
export const validateExcelData = (data, requiredColumns = []) => {
    const errors = []

    // Kiểm tra mảng không rỗng
    if (!Array.isArray(data) || data.length === 0) {
        return {
            valid: false,
            errors: ['File Excel không chứa dữ liệu']
        }
    }

    // Kiểm tra các cột bắt buộc
    const firstRow = data[0]
    const keys = Object.keys(firstRow)

    for (const col of requiredColumns) {
        if (!keys.includes(col)) {
            errors.push(`Thiếu cột: ${col}`)
        }
    }

    // Kiểm tra dữ liệu trong từng dòng
    data.forEach((row, index) => {
        for (const col of requiredColumns) {
            const value = row[col]
            if (!value || (typeof value === 'string' && value.trim() === '')) {
                errors.push(`Dòng ${index + 2}: Cột "${col}" không được để trống`)
            }
        }
    })

    return {
        valid: errors.length === 0,
        errors
    }
}

/**
 * Parse dữ liệu Excel thành format mong muốn
 * @param {Array} data - Mảng dữ liệu từ Excel
 * @param {Object} mapping - Ánh xạ cột (key: tên cột Excel, value: tên field mong muốn)
 * @returns {Array} Mảng dữ liệu đã parse
 */
export const parseExcelData = (data, mapping = {}) => {
    return data.map(row => {
        const parsed = {}
        
        for (const [excelKey, fieldKey] of Object.entries(mapping)) {
            parsed[fieldKey] = row[excelKey]
        }
        
        return parsed
    })
}
