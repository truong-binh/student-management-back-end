/**
 * Tách fullName thành firstName và lastName
 * @param {string} fullName - Họ và tên đầy đủ (vd: "Nguyễn Văn A")
 * @returns {Object} Object chứa { firstName, lastName }
 */
export function splitFullName(fullName) {
    if (!fullName || typeof fullName !== 'string') {
        return {
            firstName: '',
            lastName: ''
        }
    }

    const nameParts = fullName.trim().split(' ').filter(Boolean)

    if (nameParts.length === 0) {
        return {
            firstName: '',
            lastName: ''
        }
    }

    if (nameParts.length === 1) {
        return {
            firstName: nameParts[0],
            lastName: ''
        }
    }

    // firstName là từ cuối cùng, lastName là phần còn lại
    const firstName = nameParts[nameParts.length - 1]
    const lastName = nameParts.slice(0, -1).join(' ')

    return {
        firstName,
        lastName
    }
}

/**
 * Ghép firstName và lastName thành fullName
 * @param {string} firstName - Tên
 * @param {string} lastName - Họ đệm
 * @returns {string} fullName
 */
export function joinFullName(firstName, lastName) {
    if (!firstName && !lastName) {
        return ''
    }

    if (!firstName) {
        return lastName
    }

    if (!lastName) {
        return firstName
    }

    return `${lastName} ${firstName}`
}
