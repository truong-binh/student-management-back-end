// src/configs/swagger.js
import {
    APP_NAME,
    NODE_ENV,
    PORT,
} from './index.js'

const isDev = process.env.NODE_ENV === 'development'

const swaggerSpec = {
    openapi: '3.0.3',

    info: {
        title: APP_NAME || 'Student Management System',
        description: `
🚀 RESTful API for **Student Management System**

### Features
- Authentication & Authorization (JWT)
- Course management
- Attendance & assignment tracking
- Role-based access (Teacher / Student)

### Environment
- Mode: **${NODE_ENV}**
    `,
        version: '1.0.0',
        contact: {
            name: 'Backend Team',
        },
    },

    servers: [
        {
            url:
        process.env.NODE_ENV === 'development'
            ? `http://localhost:${PORT}`
            : process.env.APP_URL_API,
            description:
        process.env.NODE_ENV === 'development'
            ? 'Development server'
            : 'Production server',
        },
    ],

    tags: [
        { name: 'Auth', description: 'Authentication & Authorization' },
        { name: 'User', description: 'User management' },
        { name: 'Course', description: 'Course management' },
        { name: 'Syllabus', description: 'Syllabus (Đề cương) APIs' },
        { name: 'Attendance', description: 'Attendance APIs' },
        { name: 'Assignment', description: 'Assignment APIs' },
        { name: 'Submission', description: 'Submission APIs' },
        { name: 'Notification', description: 'Notification APIs' },
        { name: 'Test', description: 'Testing APIs' },
    ],

    components: {
        securitySchemes: {
            BearerAuth: {
                type: 'http',
                scheme: 'bearer',
                bearerFormat: 'JWT',
            },
        },

        responses: {
            UnauthorizedError: {
                description: 'Access token is missing or invalid',
            },
            ForbiddenError: {
                description: 'You do not have permission',
            },
            NotFoundError: {
                description: 'Resource not found',
            },
            ValidationError: {
                description: 'Invalid request data',
            },
        },
    },

    paths: {
        '/api/users/admin': {
            get: {
                tags: ['User'],
                summary: 'Lấy danh sách người dùng (chỉ LECTURER)',
                description: 'Trả về danh sách tất cả người dùng. Chỉ LECTURER được phép.',
                security: [{ BearerAuth: [] }],
                responses: {
                    200: {
                        description: 'Danh sách người dùng',
                        content: {
                            'application/json': {
                                example: {
                                    success: true,
                                    data: [
                                        {
                                            id: '65f2...',
                                            userCode: 'B21DCCN001',
                                            email: 'b21dccn001@stu.ptit.edu.vn',
                                            fullName: 'Nguyen Van A',
                                            role: 'LECTURER',
                                            status: 'ACTIVE'
                                        }
                                    ]
                                }
                            }
                        }
                    },
                    401: { $ref: '#/components/responses/UnauthorizedError' },
                    403: { $ref: '#/components/responses/ForbiddenError' }
                }
            }
        },
        '/api/users/{id}': {
            get: {
                tags: ['User'],
                summary: 'Lấy thông tin người dùng theo ID',
                security: [{ BearerAuth: [] }],
                parameters: [
                    {
                        name: 'id',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                        description: 'ID người dùng'
                    }
                ],
                responses: {
                    200: {
                        description: 'Thông tin người dùng',
                        content: {
                            'application/json': {
                                example: {
                                    success: true,
                                    data: {
                                        id: '65f2...',
                                        userCode: 'B21DCCN001',
                                        email: 'b21dccn001@stu.ptit.edu.vn',
                                        fullName: 'Nguyen Van A',
                                        role: 'LECTURER',
                                        status: 'ACTIVE'
                                    }
                                }
                            }
                        }
                    },
                    404: { $ref: '#/components/responses/NotFoundError' },
                    401: { $ref: '#/components/responses/UnauthorizedError' }
                }
            }
        },
        '/api/users/admin/{id}': {
            put: {
                tags: ['User'],
                summary: 'Cập nhật thông tin người dùng (Admin)',
                description: 'Chỉ LECTURER được phép cập nhật thông tin người dùng.',
                security: [{ BearerAuth: [] }],
                parameters: [
                    {
                        name: 'id',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                        description: 'ID người dùng'
                    }
                ],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                properties: {
                                    userCode: { type: 'string' },
                                    userCodeYear: { type: 'string' },
                                    email: { type: 'string' },
                                    password: { type: 'string' },
                                    fullName: { type: 'string' },
                                    role: { type: 'string', enum: ['STUDENT', 'LECTURER'] },
                                    status: { type: 'string', enum: ['ACTIVE', 'INACTIVE'] }
                                }
                            }
                        }
                    }
                },
                responses: {
                    200: {
                        description: 'Cập nhật thành công',
                        content: {
                            'application/json': {
                                example: {
                                    success: true,
                                    data: {
                                        id: '65f2...',
                                        userCode: 'B21DCCN001',
                                        email: 'b21dccn001@stu.ptit.edu.vn',
                                        fullName: 'Nguyen Van A',
                                        role: 'LECTURER',
                                        status: 'ACTIVE'
                                    }
                                }
                            }
                        }
                    },
                    404: { $ref: '#/components/responses/NotFoundError' },
                    401: { $ref: '#/components/responses/UnauthorizedError' },
                    403: { $ref: '#/components/responses/ForbiddenError' }
                }
            }
        },
        '/api/users/admin/{id}/status': {
            patch: {
                tags: ['User'],
                summary: 'Cập nhật trạng thái ACTIVE/INACTIVE (Admin)',
                description: 'Chỉ LECTURER được phép cập nhật trạng thái người dùng.',
                security: [{ BearerAuth: [] }],
                parameters: [
                    {
                        name: 'id',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                        description: 'ID người dùng'
                    }
                ],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['status'],
                                properties: {
                                    status: { type: 'string', enum: ['ACTIVE', 'INACTIVE'], example: 'ACTIVE' }
                                }
                            }
                        }
                    }
                },
                responses: {
                    200: {
                        description: 'Cập nhật trạng thái thành công',
                        content: {
                            'application/json': {
                                example: {
                                    success: true,
                                    data: {
                                        id: '65f2...',
                                        status: 'ACTIVE'
                                    }
                                }
                            }
                        }
                    },
                    404: { $ref: '#/components/responses/NotFoundError' },
                    401: { $ref: '#/components/responses/UnauthorizedError' },
                    403: { $ref: '#/components/responses/ForbiddenError' }
                }
            }
        },
        '/api/users/admin/{id}/role': {
            patch: {
                tags: ['User'],
                summary: 'Cập nhật role người dùng (Admin)',
                description: 'Chỉ LECTURER được phép cập nhật role (STUDENT/LECTURER).',
                security: [{ BearerAuth: [] }],
                parameters: [
                    {
                        name: 'id',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                        description: 'ID người dùng'
                    }
                ],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['role'],
                                properties: {
                                    role: { type: 'string', enum: ['STUDENT', 'LECTURER'], example: 'LECTURER' }
                                }
                            }
                        }
                    }
                },
                responses: {
                    200: {
                        description: 'Cập nhật role thành công',
                        content: {
                            'application/json': {
                                example: {
                                    success: true,
                                    data: {
                                        id: '65f2...',
                                        role: 'LECTURER'
                                    }
                                }
                            }
                        }
                    },
                    404: { $ref: '#/components/responses/NotFoundError' },
                    401: { $ref: '#/components/responses/UnauthorizedError' },
                    403: { $ref: '#/components/responses/ForbiddenError' }
                }
            }
        },
        '/api/test': {
            get: {
                tags: ['Test'],
                summary: 'Test API',
                description: 'Check API availability',
                responses: {
                    200: {
                        description: 'Server is running',
                        content: {
                            'application/json': {
                                example: {
                                    success: true,
                                    message: 'API is working',
                                },
                            },
                        },
                    },
                },
            },
        },

        // ==========================================
        // AUTH APIs
        // ==========================================
        '/api/auth/register': {
            post: {
                tags: ['Auth'],
                summary: 'Đăng ký tài khoản sinh viên',
                description: 'Đăng ký tài khoản mới. Email phải có đuôi @stu.ptit.edu.vn',
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['userCode', 'userCodeYear', 'email', 'password', 'fullName'],
                                properties: {
                                    userCode: { type: 'string', example: 'B21DCCN001' },
                                    userCodeYear: { type: 'string', example: '2021' },
                                    email: { type: 'string', example: 'b21dccn001@stu.ptit.edu.vn' },
                                    password: { type: 'string', example: 'Password@123' },
                                    fullName: { type: 'string', example: 'Nguyen Van A' }
                                }
                            }
                        }
                    }
                },
                responses: {
                    200: {
                        description: 'Đăng ký thành công',
                        content: {
                            'application/json': {
                                example: {
                                    status: 200,
                                    success: true,
                                    message: 'Đăng ký thành công, vui lòng kiểm tra email',
                                    data: null
                                }
                            }
                        }
                    },
                    400: {
                        description: 'Dữ liệu không hợp lệ'
                    },
                    409: {
                        description: 'Email hoặc mã sinh viên đã tồn tại'
                    }
                }
            }
        },

        '/api/auth/verify-email': {
            get: {
                tags: ['Auth'],
                summary: 'Xác thực email',
                description: 'Xác thực tài khoản thông qua token gửi về email',
                parameters: [
                    {
                        name: 'token',
                        in: 'query',
                        required: true,
                        schema: {
                            type: 'string'
                        },
                        description: 'Verification token được gửi qua email'
                    }
                ],
                responses: {
                    200: {
                        description: 'Xác thực thành công',
                        content: {
                            'application/json': {
                                example: {
                                    status: 200,
                                    success: true,
                                    message: 'Xác thực email thành công',
                                    data: null
                                }
                            }
                        }
                    },
                    400: {
                        description: 'Token không hợp lệ hoặc hết hạn'
                    }
                }
            }
        },

        '/api/auth/login': {
            post: {
                tags: ['Auth'],
                summary: 'Đăng nhập',
                description: 'Đăng nhập bằng email và mật khẩu',
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['email', 'password'],
                                properties: {
                                    email: { type: 'string', example: 'b21dccn001@stu.ptit.edu.vn' },
                                    password: { type: 'string', example: 'Password@123' }
                                }
                            }
                        }
                    }
                },
                responses: {
                    200: {
                        description: 'Đăng nhập thành công',
                        content: {
                            'application/json': {
                                example: {
                                    status: 200,
                                    success: true,
                                    message: 'Đăng nhập thành công',
                                    data: {
                                        token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
                                        user: {
                                            id: '65f2...',
                                            email: 'b21dccn001@stu.ptit.edu.vn',
                                            fullName: 'Nguyen Van A',
                                            role: 'STUDENT'
                                        }
                                    }
                                }
                            }
                        }
                    },
                    401: {
                        description: 'Sai email hoặc mật khẩu'
                    }
                }
            }
        },

        '/api/auth/forgot-password': {
            post: {
                tags: ['Auth'],
                summary: 'Quên mật khẩu',
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['email'],
                                properties: {
                                    email: { type: 'string', example: 'abc@stu.ptit.edu.vn' }
                                }
                            }
                        }
                    }
                },
                responses: {
                    200: {
                        description: 'Gửi email thành công'
                    }
                }
            }
        },

        '/api/auth/reset-password': {
            post: {
                tags: ['Auth'],
                summary: 'Đặt lại mật khẩu',
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['token', 'password'],
                                properties: {
                                    token: { type: 'string' },
                                    password: { type: 'string' }
                                }
                            }
                        }
                    }
                },
                responses: {
                    200: {
                        description: 'Reset thành công'
                    }
                }
            }
        },

        '/api/auth/change-password': {
            post: {
                tags: ['Auth'],
                summary: 'Đổi mật khẩu (yêu cầu đăng nhập)',
                security: [
                    {
                        BearerAuth: []
                    }
                ],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['oldPassword', 'newPassword'],
                                properties: {
                                    oldPassword: { type: 'string' },
                                    newPassword: { type: 'string' }
                                }
                            }
                        }
                    }
                },
                responses: {
                    200: {
                        description: 'Đổi mật khẩu thành công'
                    },
                    401: {
                        description: 'Chưa đăng nhập'
                    },
                    400: {
                        description: 'Mật khẩu cũ không đúng'
                    }
                }
            }
        },
        // COURSE APIs  
        '/api/courses': {
            get: {
                tags: ['Course'],
                summary: 'Lấy danh sách khóa học',
                description: 'Yêu cầu đăng nhập. Hiển thị toàn bộ danh sách khóa học (kèm thông tin giảng viên).',
                security: [{ BearerAuth: [] }],
                responses: {
                    200: {
                        description: 'Lấy danh sách thành công',
                        content: {
                            'application/json': {
                                example: {
                                    status: 200,
                                    success: true,
                                    message: 'Lấy danh sách khóa học thành công',
                                    data: []
                                }
                            }
                        }
                    },
                    401: { $ref: '#/components/responses/UnauthorizedError' }
                }
            },
            post: {
                tags: ['Course'],
                summary: 'Tạo khóa học mới & Cấu trúc điểm',
                description: 'Chỉ LECTURER mới được phép tạo. Thông tin chung nằm trong `courseInfo`, cấu trúc điểm nằm trong `gradeComponents`. Tổng hệ số điểm phải bằng 100%. Muốn thêm các đầu điểm thì đổi `isMandatory: false` thành true.',
                security: [{ BearerAuth: [] }],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['courseInfo', 'gradeComponents'],
                                properties: {
                                    courseInfo: {
                                        type: 'object',
                                        required: ['courseCode', 'courseName', 'semester'],
                                        properties: {
                                            courseCode: { type: 'string', example: 'INT1339' },
                                            courseName: { type: 'string', example: 'Lập trình Web' },
                                            semester: { type: 'string', example: 'Học kỳ 1 - 2026' },
                                            credits: { type: 'number', example: 3 },
                                            description: { type: 'string', example: 'Khóa học lập trình NodeJS cơ bản' }
                                        }
                                    },
                                    gradeComponents: {
                                        type: 'array',
                                        items: {
                                            type: 'object',
                                            properties: {
                                                name: { type: 'string' },
                                                weight: { type: 'number' },
                                                type: { type: 'string', enum: ['ATTENDANCE', 'ASSIGNMENT', 'MIDTERM', 'FINAL_EXAM', 'OTHER'] },
                                                isMandatory: { type: 'boolean' }
                                            }
                                        }
                                    }
                                }
                            },
                            example: {
                                courseInfo: {
                                    courseCode: 'INT1339',
                                    courseName: 'Lập trình Web',
                                    semester: 'Học kỳ 1 - 2026',
                                    credits: 3,
                                    description: 'Khóa học lập trình NodeJS cơ bản.'
                                },
                                gradeComponents: [
                                    { name: 'Điểm danh (Bắt buộc)', type: 'ATTENDANCE', weight: 10, isMandatory: true },
                                    { name: 'Bài tập (Tùy chọn), đổi thành `true` nếu muốn sử dụng điểm thành phần này', type: 'ASSIGNMENT', weight: 15, isMandatory: false },
                                    { name: 'Thuyết trình (Tùy chọn), đổi thành `true` nếu muốn sử dụng điểm thành phần này', type: 'OTHER', weight: 10, isMandatory: false },
                                    { name: 'Bài tập nhóm (Tùy chọn), đổi thành `true` nếu muốn sử dụng điểm thành phần này', type: 'OTHER', weight: 10, isMandatory: false },
                                    { name: 'Giữa kỳ (Tùy chọn), đổi thành `true` nếu muốn sử dụng điểm thành phần này', type: 'MIDTERM', weight: 15, isMandatory: false },
                                    { name: 'Cuối kỳ (Bắt buộc)', type: 'FINAL_EXAM', weight: 40, isMandatory: true }
                                ]
                            }
                        }
                    }
                },
                responses: {
                    201: { description: 'Tạo khóa học thành công' },
                    400: { description: 'Lỗi validate tổng phần trăm điểm' },
                    401: { $ref: '#/components/responses/UnauthorizedError' },
                    403: { $ref: '#/components/responses/ForbiddenError' }
                }
            }
        },

        '/api/courses/{id}': {
            get: {
                tags: ['Course'],
                summary: 'Xem chi tiết khóa học',
                description: 'Lấy thông tin của một khóa học dựa vào ID.',
                security: [{ BearerAuth: [] }],
                parameters: [
                    { name: 'id', in: 'path', required: true, schema: { type: 'string' } }
                ],
                responses: {
                    200: { description: 'Thành công' },
                    401: { $ref: '#/components/responses/UnauthorizedError' },
                    404: { $ref: '#/components/responses/NotFoundError' }
                }
            },
            put: {
                tags: ['Course'],
                summary: 'Cập nhật khóa học',
                description: 'Cập nhật thông tin cơ bản. (Lưu ý: Để sửa cấu trúc điểm, vui lòng gọi API /grade-config).',
                security: [{ BearerAuth: [] }],
                parameters: [
                    { name: 'id', in: 'path', required: true, schema: { type: 'string' } }
                ],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                properties: {
                                    courseName: { type: 'string', example: 'Lập trình Web nâng cao' },
                                    semester: { type: 'string', example: 'Học kỳ 2 - 2026' },
                                    credits: { type: 'number', example: 4 },
                                    description: { type: 'string', example: 'Nhập mô tả về môn học này'}
                                }
                            }
                        }
                    }
                },
                responses: {
                    200: { description: 'Cập nhật thành công' },
                    401: { $ref: '#/components/responses/UnauthorizedError' },
                    403: { $ref: '#/components/responses/ForbiddenError' },
                    404: { $ref: '#/components/responses/NotFoundError' }
                }
            },
            delete: {
                tags: ['Course'],
                summary: 'Xóa khóa học',
                description: 'Xóa vĩnh viễn khóa học. Chỉ LECTURER được thao tác.',
                security: [{ BearerAuth: [] }],
                parameters: [
                    { name: 'id', in: 'path', required: true, schema: { type: 'string' } }
                ],
                responses: {
                    200: { description: 'Xóa thành công' },
                    401: { $ref: '#/components/responses/UnauthorizedError' },
                    403: { $ref: '#/components/responses/ForbiddenError' },
                    404: { $ref: '#/components/responses/NotFoundError' }
                }
            }
        },

        // ==========================================
        // GRADE MANAGEMENT (TÍCH HỢP VÀO COURSE)
        // ==========================================
        // ==========================================
        // 2. CẬP NHẬT CẤU TRÚC ĐIỂM (API Tách rời)
        // ==========================================
        '/api/courses/{courseId}/grade-config': {
            patch: {
                tags: ['Course'],
                summary: 'Cập nhật lại % Điểm của Khóa học (Giảng viên)',
                description: `
API chuyên biệt để Giảng viên kéo thả, cập nhật lại cấu trúc điểm của lớp.
**Chốt chặn:** Hệ thống sẽ báo lỗi 400 và chặn lại nếu lớp học **đã có sinh viên được nhập điểm**.
                `,
                security: [{ BearerAuth: [] }],
                parameters: [
                    { name: 'courseId', in: 'path', required: true, schema: { type: 'string' } }
                ],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                properties: {
                                    gradeComponents: {
                                        type: 'array',
                                        items: {
                                            type: 'object',
                                            properties: {
                                                name: { type: 'string' },
                                                weight: { type: 'number' },
                                                type: { type: 'string' },
                                                isMandatory: { type: 'boolean' }
                                            }
                                        }
                                    }
                                },
                                required: ['gradeComponents']
                            },
                            example: {
                                gradeComponents: [
                                    { name: 'Điểm danh (Bắt buộc)', type: 'ATTENDANCE', weight: 10, isMandatory: true },
                                    { name: 'Bài tập (Tùy chọn), đổi thành `true` nếu muốn sửa dụng điểm thành phần này', type: 'ASSIGNMENT', weight: 15, isMandatory: false },
                                    { name: 'Thuyết trình (Tùy chọn), đổi thành `true` nếu muốn sửa dụng điểm thành phần này', type: 'OTHER', weight: 10, isMandatory: false },
                                    { name: 'Bài tập nhóm (Tùy chọn), đổi thành `true` nếu muốn sửa dụng điểm thành phần này', type: 'OTHER', weight: 10, isMandatory: false },
                                    { name: 'Giữa kỳ (Tùy chọn), đổi thành `true` nếu muốn sửa dụng điểm thành phần này', type: 'MIDTERM', weight: 15, isMandatory: false },
                                    { name: 'Cuối kỳ (Bắt buộc)', type: 'FINAL_EXAM', weight: 40, isMandatory: true }
                                ]
                            }
                        }
                    }
                },
                responses: {
                    200: { description: 'Cập nhật % điểm thành công' },
                    400: { description: 'Lỗi: Lớp đã có người được nhập điểm, không thể sửa %' },
                    403: { $ref: '#/components/responses/ForbiddenError' }
                }
            }
        },

        '/api/courses/{courseId}/grades/students/{studentId}/components/{componentId}': {
            patch: {
                tags: ['Course'],
                summary: 'Nhập/Sửa điểm thành phần (Giảng viên)',
                description: `
Cập nhật điểm thành phần (Điểm danh, Giữa kỳ...).
**💡 Lưu ý đối với điểm Bài tập (ASSIGNMENT):** Nếu giảng viên nhập điểm vào cột này, hệ thống sẽ **ưu tiên sử dụng điểm này** thay vì tự động chia trung bình các bài nộp trên hệ thống. (Tính năng ghi đè điểm).
Bắn thông báo cho sinh viên nếu có sửa đổi. Khóa (403) nếu đã chốt Cuối kỳ.
                `,
                security: [{ BearerAuth: [] }],
                parameters: [
                    { name: 'courseId', in: 'path', required: true, schema: { type: 'string' } },
                    { name: 'studentId', in: 'path', required: true, schema: { type: 'string' } },
                    { name: 'componentId', in: 'path', required: true, schema: { type: 'string' }, description: 'ID của cột điểm cần nhập' }
                ],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['score'],
                                properties: { score: { type: 'number', minimum: 0, maximum: 10, example: 8.5 } }
                            }
                        }
                    }
                },
                responses: {
                    200: { 
                        description: 'Cập nhật điểm thành phần thành công',
                        content: {
                            'application/json': {
                                example: {
                                    status: 200,
                                    success: true,
                                    message: 'Cập nhật thành công',
                                    data: {
                                        _id: '69e4a4d1c42dd08c2479d5a7',
                                        course: '69e4a03f3eaaf459df5c74b9',
                                        student: '69dda177ecad51ff25621cdc',
                                        componentScores: [
                                            {
                                                componentId: '69e4a03f3eaaf459df5c74ba',
                                                name: 'Điểm danh (Bắt buộc)',
                                                score: 9
                                            },
                                            {
                                                componentId: '69e4a03f3eaaf459df5c74bc',
                                                name: 'Thuyết trình (Tùy chọn)',
                                                score: 8.5
                                            }
                                        ],
                                        finalExamScore: null,
                                        isLocked: false,
                                        isExported: false,
                                        createdAt: '2026-04-19T09:48:01.897Z',
                                        updatedAt: '2026-04-19T09:48:59.890Z'
                                    }
                                }
                            }
                        }
                    },
                    401: { $ref: '#/components/responses/UnauthorizedError' },
                    403: { description: 'Lỗi: Điểm bị đóng băng hoặc đã khóa xuất bảng điểm' },
                    404: { description: 'Lỗi: Không tìm thấy sinh viên hoặc khóa học' }
                }
            }
        },
        
        '/api/courses/{courseId}/grades/students/{studentId}/final': {
            patch: {
                tags: ['Course'],
                summary: 'Nhập điểm Cuối kỳ & Đóng băng thành phần (Giảng viên)',
                description: 'Cập nhật điểm Cuối kỳ. Khi nhập thành công, các điểm thành phần của sinh viên này sẽ bị khóa cứng (isLocked = true) để đảm bảo tính toàn vẹn dữ liệu. Bắn thông báo cho sinh viên nếu có sửa đổi.',
                security: [{ BearerAuth: [] }],
                parameters: [
                    { name: 'courseId', in: 'path', required: true, schema: { type: 'string' } },
                    { name: 'studentId', in: 'path', required: true, schema: { type: 'string' } }
                ],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['score'],
                                properties: { score: { type: 'number', minimum: 0, maximum: 10, example: 8.0 } }
                            }
                        }
                    }
                },
                responses: {
                    200: {
                        description: 'Cập nhật điểm cuối kỳ thành công và đã khóa điểm thành phần',
                        content: {
                            'application/json': {
                                example: {
                                    status: 200,
                                    success: true,
                                    message: 'Đã cập nhật và khóa',
                                    data: {
                                        _id: '69e4a4d1c42dd08c2479d5a7',
                                        course: '69e4a03f3eaaf459df5c74b9',
                                        student: '69dda177ecad51ff25621cdc',
                                        componentScores: [
                                            {
                                                componentId: '69e4a03f3eaaf459df5c74ba',
                                                name: 'Điểm danh (Bắt buộc)',
                                                score: 9
                                            },
                                            {
                                                componentId: '69e4a03f3eaaf459df5c74bb',
                                                name: 'Bài tập (Tùy chọn)',
                                                score: 9
                                            },
                                            {
                                                componentId: '69e4a03f3eaaf459df5c74bc',
                                                name: 'Thuyết trình (Tùy chọn)',
                                                score: 8.5
                                            }
                                        ],
                                        finalExamScore: 8, 
                                        isLocked: true,    
                                        isExported: false,
                                        createdAt: '2026-04-19T09:48:01.897Z',
                                        updatedAt: '2026-04-19T09:55:00.000Z'
                                    }
                                }
                            }
                        }
                    },
                    401: { $ref: '#/components/responses/UnauthorizedError' },
                    403: { description: 'Lỗi: Điểm bị đóng băng hoặc đã khóa xuất bảng điểm' },
                    404: { description: 'Lỗi: Không tìm thấy sinh viên hoặc bảng điểm' }
                }
            },
            get: {
                tags: ['Course'],
                summary: 'Xem điểm Tổng kết tự động (Giảng viên/Sinh viên)',
                description: `
Hệ thống tính điểm on-the-fly dựa trên cấu trúc thực tế của lớp học.
- **Quyền truy cập:** Giảng viên xem được tất cả, Sinh viên chỉ xem được của chính mình.
- **Cỗ máy tính điểm thông minh:**
  + Tự động phạt thi (Cuối kỳ = 0) nếu điểm danh < 7.
  + Điểm Bài tập (ASSIGNMENT): Ưu tiên lấy điểm giảng viên đã nhập tay (ghi đè). Nếu trống, hệ thống tự động tính trung bình các bài tập hiện có.
  + Hỗ trợ đầy đủ các đầu điểm tùy chọn (type: OTHER).
- **Dữ liệu trả về:** Bao gồm thông tin định danh sinh viên và mảng chi tiết từng cột điểm kèm hệ số % tương ứng.
                `,
                security: [{ BearerAuth: [] }],
                parameters: [
                    { name: 'courseId', in: 'path', required: true, schema: { type: 'string' } },
                    { name: 'studentId', in: 'path', required: true, schema: { type: 'string' } }
                ],
                responses: { 
                    200: { 
                        description: 'Lấy dữ liệu bảng điểm chi tiết thành công',
                        content: {
                            'application/json': {
                                example: {
                                    status: 200,
                                    success: true,
                                    message: 'Thành công',
                                    data: {
                                        status: 'COMPLETED',
                                        finalScore: 7.7,
                                        student: {
                                            _id: '69d29...',
                                            userCode: 'B21DCCN001',
                                            fullName: 'Nguyễn Văn A',
                                            email: 'b21dccn001@stu.ptit.edu.vn'
                                        },
                                        components: [
                                            {
                                                componentId: '65f3a1...',
                                                name: 'Điểm danh (Bắt buộc)',
                                                type: 'ATTENDANCE',
                                                weight: 10,
                                                score: 8.5
                                            },
                                            {
                                                componentId: '65f3a2...',
                                                name: 'Bài tập (Tùy chọn)',
                                                type: 'ASSIGNMENT',
                                                weight: 15,
                                                score: 9.0
                                            },
                                            {
                                                componentId: '65f3a3...',
                                                name: 'Thuyết trình (Tùy chọn)',
                                                type: 'OTHER',
                                                weight: 10,
                                                score: 7.5
                                            },
                                            {
                                                componentId: '65f3a4...',
                                                name: 'Bài tập nhóm (Tùy chọn)',
                                                type: 'OTHER',
                                                weight: 10,
                                                score: 7.5
                                            },
                                            {
                                                componentId: '65f3a5...',
                                                name: 'Giữa kỳ (Tùy chọn)',
                                                type: 'MIDTERM',
                                                weight: 15,
                                                score: 8.0
                                            },
                                            {
                                                componentId: '65f3a6...',
                                                name: 'Cuối kỳ (Bắt buộc)',
                                                type: 'FINAL_EXAM',
                                                weight: 40,
                                                score: 7.0
                                            }
                                        ]
                                    }
                                }
                            }
                        }
                    },
                    404: { description: 'Không tìm thấy dữ liệu bảng điểm' }
                }
            }
        },
        // ==========================================
        // STUDENT MANAGEMENT APIs
        // ==========================================
        '/api/courses/{courseid}/students': {
            get: {
                tags: ['Course'],
                summary: 'Lấy danh sách sinh viên của lớp học phần',
                description: 'Trả về danh sách tất cả sinh viên thuộc một khóa học (course) cụ thể. Yêu cầu đã đăng nhập.',
                security: [{ BearerAuth: [] }],
                parameters: [
                    {
                        name: 'courseid',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                        description: 'ID của khóa học (MongoDB ObjectId)'
                    },
                    {
                        name: 'page',
                        in: 'query',
                        schema: { type: 'integer', default: 1 },
                        description: 'Số trang (bắt đầu từ 1)'
                    },
                    {
                        name: 'limit',
                        in: 'query',
                        schema: { type: 'integer', default: 10 },
                        description: 'Số lượng sinh viên mỗi trang'
                    },
                    {
                        name: 'search',
                        in: 'query',
                        schema: { type: 'string' },
                        description: 'Tìm kiếm theo mã sinh viên, tên hoặc email'
                    }
                ],
                responses: {
                    200: {
                        description: 'Lấy danh sách sinh viên thành công',
                        content: {
                            'application/json': {
                                example: {
                                    status: 200,
                                    success: true,
                                    message: 'Lấy danh sách sinh viên thành công',
                                    data: {
                                        items: [
                                            {
                                                _id: '66f1c0...',
                                                course: '66f1bf...',
                                                student: {
                                                    _id: '65f2...',
                                                    userCode: 'B21DCCN001',
                                                    email: 'b21dccn001@stu.ptit.edu.vn',
                                                    fullName: 'Nguyen Van A',
                                                    status: 'ACTIVE'
                                                },
                                                joinedAt: '2026-03-01T10:00:00.000Z'
                                            }
                                        ],
                                        pagination: {
                                            totalItems: 30,
                                            currentPage: 1,
                                            itemsPerPage: 10,
                                            totalPages: 3
                                        }
                                    }
                                }
                            }
                        }
                    },
                    401: { $ref: '#/components/responses/UnauthorizedError' },
                    404: { $ref: '#/components/responses/NotFoundError' }
                }
            },
            post: {
                tags: ['Course'],
                summary: 'Thêm một sinh viên vào lớp học phần',
                description: 'Chỉ LECTURER mới được phép. Thêm một sinh viên cụ thể vào khóa học bằng mã sinh viên (userCode).',
                security: [{ BearerAuth: [] }],
                parameters: [
                    {
                        name: 'courseid',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                        description: 'ID của khóa học (MongoDB ObjectId)'
                    }
                ],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['userCode'],
                                properties: {
                                    userCode: { type: 'string', example: 'B21DCCN001', description: 'Mã sinh viên (userCode)' }
                                }
                            }
                        }
                    }
                },
                responses: {
                    201: {
                        description: 'Thêm sinh viên vào lớp thành công',
                        content: {
                            'application/json': {
                                example: {
                                    status: 201,
                                    success: true,
                                    message: 'Thêm sinh viên vào lớp thành công',
                                    data: {
                                        _id: '66f1c0...',
                                        course: '66f1bf...',
                                        student: {
                                            _id: '65f2...',
                                            userCode: 'B21DCCN001',
                                            email: 'b21dccn001@stu.ptit.edu.vn',
                                            fullName: 'Nguyen Van A'
                                        },
                                        joinedAt: '2026-03-01T10:00:00.000Z'
                                    }
                                }
                            }
                        }
                    },
                    400: { $ref: '#/components/responses/ValidationError' },
                    401: { $ref: '#/components/responses/UnauthorizedError' },
                    403: { $ref: '#/components/responses/ForbiddenError' },
                    404: { $ref: '#/components/responses/NotFoundError' },
                    409: {
                        description: 'Sinh viên đã được thêm vào lớp học phần này'
                    }
                }
            }
        },

        '/api/courses/{courseid}/students/{studentid}': {
            delete: {
                tags: ['Course'],
                summary: 'Xóa một sinh viên khỏi lớp học phần',
                description: 'Chỉ LECTURER mới được phép. Xóa sinh viên khỏi khóa học.',
                security: [{ BearerAuth: [] }],
                parameters: [
                    {
                        name: 'courseid',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                        description: 'ID của khóa học (MongoDB ObjectId)'
                    },
                    {
                        name: 'studentid',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                        description: 'ID của sinh viên (MongoDB ObjectId)'
                    }
                ],
                responses: {
                    200: {
                        description: 'Xóa sinh viên khỏi lớp thành công',
                        content: {
                            'application/json': {
                                example: {
                                    status: 200,
                                    success: true,
                                    message: 'Xóa sinh viên khỏi lớp thành công'
                                }
                            }
                        }
                    },
                    401: { $ref: '#/components/responses/UnauthorizedError' },
                    403: { $ref: '#/components/responses/ForbiddenError' },
                    404: {
                        description: 'Sinh viên không thuộc lớp học phần này hoặc khóa học không tồn tại'
                    }
                }
            }
        },

        '/api/courses/{courseid}/import-students': {
            post: {
                tags: ['Course'],
                summary: 'Import danh sách sinh viên vào lớp học phần',
                description: 'Chỉ LECTURER mới được phép. Import nhiều sinh viên cùng lúc từ danh sách mã sinh viên (userCode).',
                security: [{ BearerAuth: [] }],
                parameters: [
                    {
                        name: 'courseid',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                        description: 'ID của khóa học (MongoDB ObjectId)'
                    }
                ],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['userCodes'],
                                properties: {
                                    userCodes: {
                                        type: 'array',
                                        items: { type: 'string' },
                                        example: ['B21DCCN001', 'B21DCCN002', 'B21DCCN003'],
                                        description: 'Mảng mã sinh viên (userCode)'
                                    }
                                }
                            }
                        }
                    }
                },
                responses: {
                    200: {
                        description: 'Import danh sách sinh viên thành công',
                        content: {
                            'application/json': {
                                example: {
                                    status: 200,
                                    success: true,
                                    message: 'Import danh sách sinh viên thành công',
                                    data: {
                                        success: true,
                                        totalFound: 3,
                                        importedCount: 2,
                                        skippedCount: 1,
                                        notFoundUsers: [],
                                        errors: []
                                    }
                                }
                            }
                        }
                    },
                    400: { $ref: '#/components/responses/ValidationError' },
                    401: { $ref: '#/components/responses/UnauthorizedError' },
                    403: { $ref: '#/components/responses/ForbiddenError' },
                    404: { $ref: '#/components/responses/NotFoundError' }
                }
            }
        },

        '/api/courses/{courseid}/import-students-excel': {
            post: {
                tags: ['Course'],
                summary: 'Import sinh viên từ file Excel',
                description: 'Chỉ LECTURER được phép. Upload file Excel để import danh sách sinh viên. Tự động bỏ qua giảng viên và người không phải sinh viên.',
                security: [{ BearerAuth: [] }],
                parameters: [
                    {
                        name: 'courseid',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                        description: 'ID của khóa học (MongoDB ObjectId)'
                    }
                ],
                requestBody: {
                    required: true,
                    content: {
                        'multipart/form-data': {
                            schema: {
                                type: 'object',
                                required: ['file'],
                                properties: {
                                    file: {
                                        type: 'string',
                                        format: 'binary',
                                        description: 'File Excel (.xlsx, .xls) với cột "Mã người học" (userCode) bắt buộc'
                                    }
                                }
                            }
                        }
                    }
                },
                responses: {
                    200: {
                        description: 'Import sinh viên từ Excel thành công',
                        content: {
                            'application/json': {
                                example: {
                                    status: 200,
                                    success: true,
                                    message: 'Import sinh viên từ Excel thành công',
                                    data: {
                                        success: true,
                                        totalInFile: 37,
                                        totalFound: 34,
                                        importedCount: 28,
                                        skippedCount: 6,
                                        notFoundUsers: ['Dòng 5: B21INVALID'],
                                        nonStudentUsers: ['Dòng 4: B23DCCC019(LECTURER)', 'Dòng 11: B23DCCC031(LECTURER)'],
                                        errors: []
                                    }
                                }
                            }
                        }
                    },
                    400: { $ref: '#/components/responses/ValidationError' },
                    401: { $ref: '#/components/responses/UnauthorizedError' },
                    403: { $ref: '#/components/responses/ForbiddenError' },
                    404: { $ref: '#/components/responses/NotFoundError' }
                }
            }
        },

        '/api/courses/{courseid}/export-students': {
            get: {
                tags: ['Course'],
                summary: 'Export danh sách sinh viên thành file Excel',
                description: 'Tải xuống danh sách sinh viên của lớp học phần dưới dạng file Excel.',
                security: [{ BearerAuth: [] }],
                parameters: [
                    {
                        name: 'courseid',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                        description: 'ID của khóa học (MongoDB ObjectId)'
                    }
                ],
                responses: {
                    200: {
                        description: 'File Excel được tải xuống thành công',
                        content: {
                            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': {
                                schema: {
                                    type: 'string',
                                    format: 'binary'
                                }
                            }
                        }
                    },
                    401: { $ref: '#/components/responses/UnauthorizedError' },
                    404: {
                        description: 'Khóa học không tồn tại hoặc lớp chưa có sinh viên'
                    }
                }
            }
        },

        // ==========================================
        // SUBMISSION APIs
        // ==========================================
        '/api/assignments/{id}/submissions': {
            post: {
                tags: ['Submission'],
                summary: 'Nộp bài tập',
                description: `
Nộp bài cho một assignment cụ thể.
 
- Yêu cầu đăng nhập (role STUDENT).
- Sinh viên phải thuộc lớp học (course) của assignment.
- Mỗi sinh viên chỉ được nộp **1 lần** cho mỗi assignment.
- Hỗ trợ upload **nhiều file** cùng lúc (tối đa 10 file, mỗi file tối đa 5MB).
- Định dạng hỗ trợ: pdf, doc, docx, zip, rar, txt, js, ts, tsx, java, c, cpp, py.
                `,
                security: [{ BearerAuth: [] }],
                parameters: [
                    {
                        name: 'id',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                        description: 'ID của assignment (MongoDB ObjectId)',
                    },
                ],
                // ✅ FIX: Đổi từ single file sang multiple files (upload.array('files', 10))
                requestBody: {
                    required: true,
                    content: {
                        'multipart/form-data': {
                            schema: {
                                type: 'object',
                                required: ['files'],
                                properties: {
                                    files: {
                                        type: 'array',
                                        items: {
                                            type: 'string',
                                            format: 'binary',
                                        },
                                        description: 'Một hoặc nhiều file bài nộp (pdf/doc/docx/zip/rar/txt/js/ts/tsx/java/c/cpp/py, tối đa 5MB mỗi file, tối đa 10 file)',
                                    },
                                },
                            },
                        },
                    },
                },
                responses: {
                    201: {
                        description: 'Nộp bài thành công',
                        content: {
                            'application/json': {
                                example: {
                                    success: true,
                                    message: 'Nộp bài thành công',
                                    data: {
                                        id: '66f1c0...',
                                        assignment: '66f1bf...',
                                        student: '65f2...',
                                        // ✅ FIX: schema mới lưu files[] thay vì fileUrl
                                        files: [
                                            {
                                                fileUrl: 'https://res.cloudinary.com/.../submissions/abc.pdf',
                                                fileName: 'bai_tap.pdf',
                                            }
                                        ],
                                        status: 'SUBMITTED',
                                        createdAt: '2026-03-01T10:00:00.000Z',
                                        updatedAt: '2026-03-01T10:00:00.000Z',
                                    },
                                },
                            },
                        },
                    },
                    400: {
                        description: 'Thiếu file hoặc file không hợp lệ (sai định dạng / vượt quá kích thước)',
                    },
                    401: { $ref: '#/components/responses/UnauthorizedError' },
                    403: {
                        description: 'Sinh viên không thuộc khóa học của assignment',
                    },
                    404: {
                        description: 'Assignment không tồn tại',
                    },
                    409: {
                        description: 'Đã nộp bài cho assignment này rồi',
                    },
                },
            },
            get: {
                tags: ['Submission'],
                summary: 'Danh sách bài nộp của một assignment (Giảng viên)',
                description: 'Lấy danh sách tất cả bài nộp của sinh viên cho một assignment. Chỉ giảng viên (LECTURER) được phép.',
                security: [{ BearerAuth: [] }],
                parameters: [
                    {
                        name: 'id',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                        description: 'ID của assignment (MongoDB ObjectId)',
                    },
                ],
                responses: {
                    200: {
                        description: 'Lấy danh sách bài nộp thành công',
                        content: {
                            'application/json': {
                                example: {
                                    success: true,
                                    message: 'Lấy danh sách bài nộp thành công',
                                    data: [
                                        {
                                            id: '66f1c0...',
                                            assignment: '66f1bf...',
                                            student: {
                                                id: '65f2...',
                                                fullName: 'Nguyen Van A',
                                                email: 'b21dccn001@stu.ptit.edu.vn',
                                                userCode: 'B21DCCN001',
                                            },
                                            files: [
                                                {
                                                    fileUrl: 'https://res.cloudinary.com/.../submissions/abc.pdf',
                                                    fileName: 'bai_tap.pdf',
                                                }
                                            ],
                                            status: 'SUBMITTED',
                                            createdAt: '2026-03-01T10:00:00.000Z',
                                        },
                                    ],
                                },
                            },
                        },
                    },
                    401: { $ref: '#/components/responses/UnauthorizedError' },
                    403: { description: 'Không có quyền — không phải giảng viên chủ khóa học' },
                    404: { description: 'Assignment không tồn tại, hoặc Course của assignment đã bị xóa' },
                },
            },
        },

        '/api/assignments/{id}/submissions/not-submitted': {
            get: {
                tags: ['Submission'],
                summary: 'Danh sách sinh viên chưa nộp bài (Giảng viên)',
                description: 'Lấy danh sách sinh viên thuộc khóa học của assignment nhưng chưa nộp bài.',
                security: [{ BearerAuth: [] }],
                parameters: [
                    {
                        name: 'id',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                        description: 'ID của assignment (MongoDB ObjectId)',
                    },
                ],
                responses: {
                    200: {
                        description: 'Lấy danh sách thành công',
                        content: {
                            'application/json': {
                                example: {
                                    success: true,
                                    message: 'Danh sách sinh viên chưa nộp bài',
                                    data: [
                                        {
                                            _id: '65f2...',
                                            fullName: 'Nguyen Van A',
                                            email: 'b21dccn001@stu.ptit.edu.vn',
                                            userCode: 'B21DCCN001',
                                        },
                                    ],
                                },
                            },
                        },
                    },
                    401: { $ref: '#/components/responses/UnauthorizedError' },
                    403: { $ref: '#/components/responses/ForbiddenError' },
                    404: { description: 'Assignment không tồn tại' },
                },
            },
        },

        '/api/submissions/{id}': {
            get: {
                tags: ['Submission'],
                summary: 'Xem chi tiết bài nộp (Giảng viên)',
                description: 'Lấy chi tiết một bài nộp, bao gồm thông tin sinh viên và assignment. Chỉ giảng viên (LECTURER) được phép.',
                security: [{ BearerAuth: [] }],
                parameters: [
                    {
                        name: 'id',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                        description: 'ID của bài nộp (Submission ID)',
                    },
                ],
                responses: {
                    200: {
                        description: 'Lấy chi tiết bài nộp thành công',
                        content: {
                            'application/json': {
                                example: {
                                    success: true,
                                    message: 'Lấy chi tiết bài nộp thành công',
                                    data: {
                                        id: '66f1c0...',
                                        assignment: {
                                            id: '66f1bf...',
                                            title: 'Bài tập tuần 1',
                                            description: 'Làm bài tập về JS cơ bản',
                                            dueDate: '2026-03-05T23:59:59.000Z',
                                        },
                                        student: {
                                            id: '65f2...',
                                            fullName: 'Nguyen Van A',
                                            email: 'b21dccn001@stu.ptit.edu.vn',
                                            userCode: 'B21DCCN001',
                                        },
                                        fileUrl: 'https://res.cloudinary.com/.../submissions/abc.pdf',
                                        status: 'SUBMITTED',
                                        score: null,
                                        aiFeedback: null,
                                        createdAt: '2026-03-01T10:00:00.000Z',
                                        updatedAt: '2026-03-01T10:00:00.000Z',
                                    },
                                },
                            },
                        },
                    },
                    401: { $ref: '#/components/responses/UnauthorizedError' },
                    403: { description: 'Không có quyền — không phải giảng viên chủ khóa học của bài nộp này' },
                    404: { description: 'Bài nộp không tồn tại, hoặc khóa học của bài tập đã bị xóa' },
                },
            },
        },

        '/api/submissions/{id}/grade/ai': {
            post: {
                tags: ['Submission'],
                summary: 'Chấm điểm tự động bằng AI cho một bài nộp (Giảng viên và SV nộp bài đó)',
                description: `
Chấm điểm tự động một bài nộp dựa trên nội dung file (hiện tại chỉ hỗ trợ file .txt).

- Chỉ giảng viên (LECTURER và SV nộp bài đó) được phép gọi API này.
- Kết quả sẽ cập nhật trực tiếp vào bài nộp: score, aiFeedback, status = 'GRADED'.
                `,
                security: [{ BearerAuth: [] }],
                parameters: [
                    {
                        name: 'id',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                        description: 'ID của bài nộp (Submission ID)',
                    },
                ],
                responses: {
                    200: {
                        description: 'Chấm điểm tự động thành công',
                        content: {
                            'application/json': {
                                example: {
                                    success: true,
                                    message: 'Chấm điểm tự động bằng AI thành công',
                                    data: {
                                        id: '66f1c0...',
                                        score: 8.5,
                                        aiFeedback: 'Bài làm tốt, đáp ứng hầu hết yêu cầu, cần cải thiện phần xử lý lỗi.',
                                        status: 'GRADED',
                                        gradedAt: '2026-03-01T11:00:00.000Z',
                                    },
                                },
                            },
                        },
                    },
                    400: {
                        description: 'Định dạng file chưa hỗ trợ chấm tự động, hoặc bài nộp đã được chấm rồi'
                    },
                    401: { $ref: '#/components/responses/UnauthorizedError' },
                    403: {description: 'Không có quyền — không phải giảng viên chủ khóa học của bài nộp này' },
                    404: {     description: 'Bài nộp không tồn tại, hoặc khóa học của bài tập đã bị xóa' },
                    500: {
                        description: 'Lỗi khi gọi AI hoặc tải file để chấm điểm',
                    },
                },
            },
        },

        '/api/my/submissions': {
            get: {
                tags: ['Submission'],
                summary: 'Xem tất cả bài nộp của mình (Sinh viên)',
                description: 'Lấy danh sách tất cả bài nộp của chính sinh viên hiện tại.',
                security: [{ BearerAuth: [] }],
                responses: {
                    200: {
                        description: 'Lấy danh sách bài nộp của bạn thành công',
                        content: {
                            'application/json': {
                                example: {
                                    success: true,
                                    message: 'Lấy danh sách bài nộp của bạn thành công',
                                    data: [
                                        {
                                            id: '66f1c0...',
                                            assignment: {
                                                id: '66f1bf...',
                                                title: 'Bài tập tuần 1',
                                                description: 'Làm bài tập về JS cơ bản',
                                                dueDate: '2026-03-05T23:59:59.000Z',
                                            },
                                            fileUrl: 'https://res.cloudinary.com/.../submissions/abc.pdf',
                                            status: 'SUBMITTED',
                                            createdAt: '2026-03-01T10:00:00.000Z',
                                        },
                                    ],
                                },
                            },
                        },
                    },
                    401: { $ref: '#/components/responses/UnauthorizedError' },
                },
            },
        },

        '/api/submissions/{id}/feedback': {
            post: {
                tags: ['Submission'],
                summary: 'Sinh viên gửi khiếu nại/phản hồi điểm',
                description: 'Chỉ STUDENT được phép. Bài nộp phải ở trạng thái GRADED.',
                security: [{ BearerAuth: [] }],
                parameters: [
                    {
                        name: 'id',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                        description: 'ID của bài nộp',
                    },
                ],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['content'],
                                properties: {
                                    content: { type: 'string', example: 'Thưa thầy, bài em code chạy đúng hết test case, nhờ thầy xem lại giúp em ạ.' }
                                }
                            }
                        }
                    }
                },
                responses: {
                    200: { description: 'Gửi phản hồi thành công (Chuyển sang PENDING)' },
                    400: { description: 'Lỗi validate hoặc bài chưa chấm điểm' },
                    403: { description: 'Không phải bài nộp của mình' }
                }
            },
            delete: {
                tags: ['Submission'],
                summary: 'Sinh viên THU HỒI khiếu nại',
                description: 'Chỉ thu hồi được khi giảng viên chưa trả lời (Trạng thái PENDING).',
                security: [{ BearerAuth: [] }],
                parameters: [
                    {
                        name: 'id',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                        description: 'ID của bài nộp',
                    },
                ],
                responses: {
                    200: { description: 'Thu hồi thành công (Reset về NONE)' },
                    400: { description: 'Giảng viên đã trả lời, không thể thu hồi' }
                }
            }
        },

        '/api/submissions/{id}/reply': {
            post: {
                tags: ['Submission'],
                summary: 'Giảng viên trả lời phản hồi',
                description: 'Chỉ LECTURER chủ khóa học được phép thao tác.',
                security: [{ BearerAuth: [] }],
                parameters: [
                    {
                        name: 'id',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                        description: 'ID của bài nộp',
                    },
                ],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['content'],
                                properties: {
                                    content: { type: 'string', example: 'Thầy đã xem lại, lỗi do file PDF hiển thị sai. Đã update điểm cho em.' }
                                }
                            }
                        }
                    }
                },
                responses: {
                    200: { description: 'Trả lời thành công (Chuyển sang RESOLVED)' },
                    400: { description: 'Sinh viên chưa gửi phản hồi' },
                    403: { description: 'Không phải giảng viên của lớp này' }
                }
            }
        },

        '/api/submissions/{id}/score': {
            patch: {
                tags: ['Submission'],
                summary: 'Giảng viên điều chỉnh điểm bài nộp',
                description: 'Chỉ LECTURER chủ khóa học được phép thao tác. Bài nộp phải ở trạng thái GRADED.',
                security: [{ BearerAuth: [] }],
                parameters: [
                    {
                        name: 'id',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                        description: 'ID của bài nộp',
                    },
                ],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['score'],
                                properties: {
                                    score: {
                                        type: 'number',
                                        example: 8.5,
                                        description: 'Điểm mới (0 ≤ score ≤ maxScore)',
                                    },
                                },
                            },
                        },
                    },
                },
                responses: {
                    200: {
                        description: 'Điều chỉnh điểm thành công',
                        content: {
                            'application/json': {
                                example: {
                                    success: true,
                                    message: 'Điều chỉnh điểm thành công: 6 → 8.5',
                                    data: {
                                        adjusted: { oldScore: 6, newScore: 8.5 },
                                        submission: {
                                            _id: '...',
                                            score: 8.5,
                                            status: 'GRADED',
                                            gradedAt: '2025-05-01T10:00:00.000Z',
                                        },
                                    },
                                },
                            },
                        },
                    },
                    400: { description: 'Bài nộp chưa được chấm điểm hoặc điểm không hợp lệ' },
                    403: { description: 'Không phải giảng viên của lớp này' },
                    404: { description: 'Không tìm thấy bài nộp' },
                },
            },
        },

        '/api/assignments/{id}/feedbacks': {
            get: {
                tags: ['Submission'],
                summary: 'Danh sách bài nộp có phản hồi (Giảng viên)',
                description: 'Lọc ra các bài nộp đang có phản hồi (PENDING hoặc RESOLVED) của một Assignment.',
                security: [{ BearerAuth: [] }],
                parameters: [
                    {
                        name: 'id',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                        description: 'ID của Assignment',
                    },
                ],
                responses: {
                    200: { description: 'Lấy danh sách thành công (PENDING nổi lên trên)' },
                    403: { description: 'Không phải giảng viên của lớp này' }
                }
            }
        },

        // ==========================================
        // SYLLABUS APIs
        // ==========================================
        '/api/courses/{courseId}/syllabus': {
            get: {
                tags: ['Syllabus'],
                summary: 'Lấy đề cương lớp học',
                description: 'Cả Giảng viên và Sinh viên của lớp đều xem được',
                security: [{ BearerAuth: [] }],
                parameters: [
                    {
                        name: 'courseId',
                        in: 'path',
                        required: true,
                        description: 'ID của khóa học',
                        schema: { type: 'string' },
                    },
                ],
                responses: {
                    200: {
                        description: 'Lấy đề cương thành công',
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    properties: {
                                        success: { type: 'boolean' },
                                        data: {
                                            type: 'object',
                                            properties: {
                                                _id: { type: 'string' },
                                                courseId: { type: 'string' },
                                                title: { type: 'string' },
                                                fileUrl: { type: 'string' },
                                                publicId: { type: 'string' },
                                                version: { type: 'number' },
                                                createdAt: { type: 'string' },
                                                updatedAt: { type: 'string' },
                                            },
                                        },
                                    },
                                },
                            },
                        },
                    },
                    404: { description: 'Đề cương không tìm thấy' },
                    401: { $ref: '#/components/responses/UnauthorizedError' },
                },
            },
            post: {
                tags: ['Syllabus'],
                summary: 'Tải lên đề cương lớp học',
                description: 'Chỉ Giảng viên của lớp mới được tải lên',
                security: [{ BearerAuth: [] }],
                parameters: [
                    {
                        name: 'courseId',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                    },
                ],
                requestBody: {
                    required: true,
                    content: {
                        'multipart/form-data': {
                            schema: {
                                type: 'object',
                                properties: {
                                    files: { type: 'string', format: 'binary' },
                                    title: { type: 'string' },
                                },
                                required: ['files'],
                            },
                        },
                    },
                },
                responses: {
                    201: { description: 'Tải lên thành công' },
                    403: { description: 'Forbidden: Chỉ Giảng viên của lớp được tải lên' },
                    401: { $ref: '#/components/responses/UnauthorizedError' },
                },
            },
            patch: {
                tags: ['Syllabus'],
                summary: 'Cập nhật đề cương lớp học',
                description: 'Chỉ Giảng viên của lớp mới được cập nhật. Tự động tăng version',
                security: [{ BearerAuth: [] }],
                parameters: [
                    {
                        name: 'courseId',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                    },
                ],
                requestBody: {
                    content: {
                        'multipart/form-data': {
                            schema: {
                                type: 'object',
                                properties: {
                                    files: { type: 'string', format: 'binary' },
                                    title: { type: 'string' },
                                },
                            },
                        },
                    },
                },
                responses: {
                    200: { description: 'Cập nhật thành công' },
                    403: { description: 'Forbidden: Chỉ Giảng viên của lớp được cập nhật' },
                    401: { $ref: '#/components/responses/UnauthorizedError' },
                },
            },
            delete: {
                tags: ['Syllabus'],
                summary: 'Xóa đề cương lớp học',
                description: 'Chỉ Giảng viên của lớp mới được xóa',
                security: [{ BearerAuth: [] }],
                parameters: [
                    {
                        name: 'courseId',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                    },
                ],
                responses: {
                    200: { description: 'Xóa thành công' },
                    403: { description: 'Forbidden: Chỉ Giảng viên của lớp được xóa' },
                    401: { $ref: '#/components/responses/UnauthorizedError' },
                },
            },
        },

        // ==========================================
        // ASSIGNMENT APIs
        // ==========================================
        '/api/courses/{courseId}/assignments': {
            get: {
                tags: ['Assignment'],
                summary: 'Lấy danh sách bài tập của một khóa học',
                description: 'Cả Giảng viên và Sinh viên đều xem được. Trạng thái (Đang mở/Quá hạn) được tính toán tự động dựa trên thời gian thực.',
                security: [{ BearerAuth: [] }],
                parameters: [
                    {
                        name: 'courseId',
                        in: 'path',
                        required: true,
                        description: 'ID của khóa học',
                        schema: { type: 'string' }
                    }
                ],
                responses: {
                    200: { description: 'Lấy danh sách thành công' },
                    401: { description: 'Chưa đăng nhập' }
                }
            },
            post: {
                tags: ['Assignment'],
                summary: 'Tạo bài tập mới cho khóa học',
                description: 'Chỉ Giảng viên TẠO RA khóa học này mới có quyền thêm bài tập.',
                security: [{ BearerAuth: [] }],
                parameters: [
                    {
                        name: 'courseId',
                        in: 'path',
                        required: true,
                        description: 'ID của khóa học',
                        schema: { type: 'string' }
                    }
                ],
                requestBody: {
                    required: true,
                    content: {
                        'multipart/form-data': {
                            schema: {
                                type: 'object',
                                required: ['title', 'dueDate'],
                                properties: {
                                    title: { type: 'string', example: 'Bài tập thực hành số 1' },
                                    description: { type: 'string', example: 'Sinh viên làm bài và nộp lại file' },
                                    file: { type: 'string', format: 'binary', description: 'File đính kèm (pdf/doc/zip...)' },
                                    dueDate: { type: 'string', format: 'date-time', example: '2026-03-20T00:00:00Z' },
                                    maxScore: { type: 'number', example: 10 }
                                }
                            }
                        }
                    }
                },
                responses: {
                    201: { description: 'Tạo bài tập thành công' },
                    400: { description: 'Dữ liệu không hợp lệ hoặc Hạn nộp là ngày trong quá khứ' },
                    403: { description: 'Không có quyền tạo (Không phải chủ khóa học)' }
                }
            }
        },

        '/api/assignments/{id}': {
            get: {
                tags: ['Assignment'],
                summary: 'Xem chi tiết một bài tập',
                security: [{ BearerAuth: [] }],
                parameters: [
                    {
                        name: 'id',
                        in: 'path',
                        required: true,
                        description: 'ID của bài tập',
                        schema: { type: 'string' }
                    }
                ],
                responses: {
                    200: { description: 'Thành công' },
                    404: { description: 'Không tìm thấy bài tập' }
                }
            },
            put: {
                tags: ['Assignment'],
                summary: 'Cập nhật thông tin bài tập',
                description: 'Chỉ Giảng viên chủ khóa học mới được phép cập nhật.',
                security: [{ BearerAuth: [] }],
                parameters: [
                    {
                        name: 'id',
                        in: 'path',
                        required: true,
                        description: 'ID của bài tập',
                        schema: { type: 'string' }
                    }
                ],
                requestBody: {
                    required: true,
                    content: {
                        'multipart/form-data': {
                            schema: {
                                type: 'object',
                                required: ['title', 'dueDate'],
                                properties: {
                                    title: { type: 'string', example: 'Bài tập thực hành số 1 (đã sửa)' },
                                    description: { type: 'string', example: 'Sinh viên làm bài và nộp lại file' },
                                    file: { type: 'string', format: 'binary', description: 'File đính kèm (pdf/doc/zip...)' },
                                    dueDate: { type: 'string', format: 'date-time', example: '2026-03-20T00:00:00Z' },
                                    maxScore: { type: 'number', example: 10 }
                                }
                            }
                        }
                    }
                },
                responses: {
                    200: { description: 'Cập nhật thành công' },
                    403: { description: 'Không có quyền sửa' },
                    404: { description: 'Không tìm thấy bài tập' }
                }
            },
            delete: {
                tags: ['Assignment'],
                summary: 'Xóa bài tập',
                description: 'Chỉ Giảng viên chủ khóa học mới được phép xóa.',
                security: [{ BearerAuth: [] }],
                parameters: [
                    {
                        name: 'id',
                        in: 'path',
                        required: true,
                        description: 'ID của bài tập',
                        schema: { type: 'string' }
                    }
                ],
                responses: {
                    200: { description: 'Xóa thành công' },
                    403: { description: 'Không có quyền xóa' },
                    404: { description: 'Không tìm thấy bài tập' }
                }
            }
        },
        
        '/api/attendance/{courseId}/import': {
            post: {
                tags: ['Attendance'],
                summary: 'Import điểm danh từ file Excel (Giảng viên)',
                description: `
Chỉ **LECTURER** là chủ lớp mới được phép.
 
**Định dạng file Excel hợp lệ:**
- Row 1–3: Tiêu đề, tên lớp, dòng trống (bỏ qua)
- Row 4: Header — cột 11 trở đi là ngày buổi học (dd/mm)
- Row 5: Giờ học (bỏ qua)  
- Row 6+: Dữ liệu sinh viên
 
**Mã điểm danh:**
| Mã | Ý nghĩa |
|----|---------|
| CM | Có mặt (PRESENT) |
| P  | Vắng có phép (EXCUSED) |
| KP | Vắng không phép (ABSENT) |
| MS | Đến muộn/Về sớm (LATE) |
| CDD / null | Chưa điểm danh — bỏ qua |
 
Import lại cùng tuần sẽ **upsert** (không tạo duplicate).
            `,
                security: [{ BearerAuth: [] }],
                parameters: [
                    {
                        name: 'courseId',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                        description: 'ID của khóa học (MongoDB ObjectId)'
                    }
                ],
                requestBody: {
                    required: true,
                    content: {
                        'multipart/form-data': {
                            schema: {
                                type: 'object',
                                required: ['file'],
                                properties: {
                                    file: {
                                        type: 'string',
                                        format: 'binary',
                                        description: 'File Excel điểm danh (.xlsx hoặc .xls), tối đa 10MB'
                                    }
                                }
                            }
                        }
                    }
                },
                responses: {
                    200: {
                        description: 'Import thành công — trả về báo cáo chi tiết',
                        content: {
                            'application/json': {
                                example: {
                                    status: 200,
                                    success: true,
                                    message: 'Import hoàn tất: 45 mới, 3 cập nhật, 2 lỗi',
                                    data: {
                                        total: 48,
                                        created: 45,
                                        updated: 3,
                                        errors: [
                                            'Mã SV "B23DCCC999" không thuộc lớp học phần này — bỏ qua',
                                            'Mã SV "B23DCCC012" tuần 3: mã trạng thái "XX" không hợp lệ — bỏ qua'
                                        ]
                                    }
                                }
                            }
                        }
                    },
                    400: {
                        description: 'File không hợp lệ hoặc thiếu dữ liệu',
                        content: {
                            'application/json': {
                                example: {
                                    status: 400,
                                    success: false,
                                    message: 'Chỉ chấp nhận file Excel (.xlsx, .xls)'
                                }
                            }
                        }
                    },
                    401: { $ref: '#/components/responses/UnauthorizedError' },
                    403: {
                        description: 'Không phải giảng viên chủ lớp',
                        content: {
                            'application/json': {
                                example: {
                                    status: 403,
                                    success: false,
                                    message: 'Chỉ giảng viên tạo khóa học mới có quyền import điểm danh'
                                }
                            }
                        }
                    },
                    404: { $ref: '#/components/responses/NotFoundError' }
                }
            }
        },
 
        '/api/attendance/{courseId}': {
            get: {
                tags: ['Attendance'],
                summary: 'Xem điểm danh theo lớp (chỉ GV được xem)',
                description: `
**Giảng viên:** phải là chủ lớp, xem toàn bộ điểm danh của tất cả sinh viên.  
            `,
                security: [{ BearerAuth: [] }],
                parameters: [
                    {
                        name: 'courseId',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                        description: 'ID của khóa học (MongoDB ObjectId)'
                    },
                    {
                        name: 'week',
                        in: 'query',
                        required: false,
                        schema: { type: 'integer', minimum: 1, maximum: 20 },
                        description: 'Lọc theo tuần (1–20). Không truyền = lấy tất cả các tuần.'
                    }
                ],
                responses: {
                    200: {
                        description: 'Danh sách bản ghi điểm danh',
                        content: {
                            'application/json': {
                                example: {
                                    status: 200,
                                    success: true,
                                    message: 'Lấy danh sách điểm danh thành công',
                                    data: [
                                        {
                                            _id: '66f1c0abc123...',
                                            course: '66f1bf...',
                                            student: {
                                                _id: '65f2...',
                                                userCode: 'B23DCCC007',
                                                fullName: 'Mai Đức Anh',
                                                className: 'D23CCPM01',
                                                email: 'b23dccc007@stu.ptit.edu.vn'
                                            },
                                            status: 'PRESENT',
                                            weekNumber: 1,
                                            recordedAt: '2026-03-01T10:00:00.000Z'
                                        }
                                    ]
                                }
                            }
                        }
                    },
                    401: { $ref: '#/components/responses/UnauthorizedError' },
                    403: { $ref: '#/components/responses/ForbiddenError' },
                    404: { $ref: '#/components/responses/NotFoundError' }
                }
            }
        },
 
        '/api/attendance/{courseId}/me': {
            get: {
                tags: ['Attendance'],
                summary: 'Xem điểm danh cá nhân (Sinh viên)',
                description: `
Chỉ **STUDENT** thuộc lớp mới được phép.  
Trả về toàn bộ lịch sử điểm danh của sinh viên đang đăng nhập trong lớp đó, kèm thống kê tổng hợp.
            `,
                security: [{ BearerAuth: [] }],
                parameters: [
                    {
                        name: 'courseId',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                        description: 'ID của khóa học (MongoDB ObjectId)'
                    }
                ],
                responses: {
                    200: {
                        description: 'Lịch sử điểm danh cá nhân + thống kê',
                        content: {
                            'application/json': {
                                example: {
                                    status: 200,
                                    success: true,
                                    message: 'Lấy điểm danh cá nhân thành công',
                                    data: {
                                        summary: {
                                            total: 10,
                                            present: 8,
                                            excused: 1,
                                            absent: 1,
                                            late: 0
                                        },
                                        records: [
                                            {
                                                _id: '66f1c0...',
                                                course: '66f1bf...',
                                                student: '65f2...',
                                                status: 'PRESENT',
                                                weekNumber: 1,
                                                recordedAt: '2026-03-01T10:00:00.000Z'
                                            },
                                            {
                                                _id: '66f1c1...',
                                                course: '66f1bf...',
                                                student: '65f2...',
                                                status: 'ABSENT',
                                                weekNumber: 2,
                                                recordedAt: '2026-03-08T10:00:00.000Z'
                                            }
                                        ]
                                    }
                                }
                            }
                        }
                    },
                    401: { $ref: '#/components/responses/UnauthorizedError' },
                    403: {
                        description: 'Không phải sinh viên hoặc không thuộc lớp',
                        content: {
                            'application/json': {
                                example: {
                                    status: 403,
                                    success: false,
                                    message: 'Bạn chưa được thêm vào lớp học này'
                                }
                            }
                        }
                    },
                    404: { $ref: '#/components/responses/NotFoundError' }
                }
            }
        },
        '/api/courses/{courseId}/announcements': {
            get: {
                tags: ['Announcement'],
                summary: 'Lấy danh sách thông báo của lớp học',
                description: 'Lấy toàn bộ thông báo, mới nhất xếp lên đầu.',
                security: [{ BearerAuth: [] }],
                parameters: [
                    {
                        name: 'courseId',
                        in: 'path',
                        required: true,
                        description: 'ID của lớp học',
                        schema: { type: 'string' }
                    }
                ],
                responses: {
                    200: { description: 'Thành công' },
                    404: { description: 'Không tìm thấy lớp học' }
                }
            },
            post: {
                tags: ['Announcement'],
                summary: 'Đăng thông báo mới',
                description: 'Chỉ Giảng viên chủ khóa học mới được phép đăng.',
                security: [{ BearerAuth: [] }],
                parameters: [
                    {
                        name: 'courseId',
                        in: 'path',
                        required: true,
                        description: 'ID của lớp học',
                        schema: { type: 'string' }
                    }
                ],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['content'],
                                properties: {
                                    content: { type: 'string', example: 'Tuần sau chúng ta học online nhé các em.' }
                                }
                            }
                        }
                    }
                },
                responses: {
                    201: { description: 'Tạo thông báo thành công' },
                    403: { description: 'Không có quyền đăng' },
                    500: { description: 'Lỗi server' }
                }
            }
        },
        '/api/courses/{courseId}/announcements/{annoId}': {
            delete: {
                tags: ['Announcement'],
                summary: 'Xóa thông báo',
                description: 'Chỉ Giảng viên chủ khóa học mới được phép xóa.',
                security: [{ BearerAuth: [] }],
                parameters: [
                    {
                        name: 'courseId',
                        in: 'path',
                        required: true,
                        description: 'ID của lớp học',
                        schema: { type: 'string' }
                    },
                    {
                        name: 'annoId',
                        in: 'path',
                        required: true,
                        description: 'ID của thông báo cần xóa',
                        schema: { type: 'string' }
                    }
                ],
                responses: {
                    200: { description: 'Xóa thành công' },
                    403: { description: 'Không có quyền xóa' },
                    404: { description: 'Không tìm thấy thông báo' }
                }
            }
        },
        '/api/courses/{courseId}/materials': {
            get: {
                tags: ['Material'],
                summary: 'Lấy danh sách tài liệu của lớp học',
                description: 'Lấy toàn bộ tài liệu, mới nhất xếp lên đầu.',
                security: [{ BearerAuth: [] }],
                parameters: [
                    {
                        name: 'courseId',
                        in: 'path',
                        required: true,
                        description: 'ID của lớp học',
                        schema: { type: 'string' }
                    }
                ],
                responses: {
                    200: { description: 'Thành công' },
                    404: { description: 'Không tìm thấy lớp học' }
                }
            },
            post: {
                tags: ['Material'],
                summary: 'Tải tài liệu lên',
                description: 'Hỗ trợ upload nhiều file cùng lúc. Chỉ Giảng viên được phép.',
                security: [{ BearerAuth: [] }],
                parameters: [
                    {
                        name: 'courseId',
                        in: 'path',
                        required: true,
                        description: 'ID của lớp học',
                        schema: { type: 'string' }
                    }
                ],
                requestBody: {
                    required: true,
                    content: {
                        'multipart/form-data': {
                            schema: {
                                type: 'object',
                                properties: {
                                    title: { type: 'string', description: 'Tiêu đề (Không bắt buộc, mặc định lấy tên file)' },
                                    attachments: {
                                        type: 'array',
                                        items: { type: 'string', format: 'binary' },
                                        description: 'Chọn một hoặc nhiều file (pdf, doc, code...)'
                                    }
                                }
                            }
                        }
                    }
                },
                responses: {
                    201: { description: 'Tải tài liệu thành công' },
                    400: { description: 'Định dạng file không hỗ trợ' },
                    403: { description: 'Không có quyền tải lên' }
                }
            }
        },
        '/api/courses/{courseId}/materials/{materialId}': {
            patch: {
                tags: ['Material'],
                summary: 'Cập nhật tiêu đề tài liệu',
                description: 'Chỉ Giảng viên chủ khóa học mới được phép cập nhật.',
                security: [{ BearerAuth: [] }],
                parameters: [
                    {
                        name: 'courseId',
                        in: 'path',
                        required: true,
                        description: 'ID của lớp học',
                        schema: { type: 'string' }
                    },
                    {
                        name: 'materialId',
                        in: 'path',
                        required: true,
                        description: 'ID của tài liệu',
                        schema: { type: 'string' }
                    }
                ],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['title'],
                                properties: {
                                    title: { type: 'string', example: 'Slide bài giảng chương 1 (Bản cập nhật)' }
                                }
                            }
                        }
                    }
                },
                responses: {
                    200: { description: 'Cập nhật thành công' },
                    403: { description: 'Không có quyền sửa' },
                    404: { description: 'Không tìm thấy tài liệu' }
                }
            },
            delete: {
                tags: ['Material'],
                summary: 'Xóa tài liệu',
                description: 'Xóa dữ liệu và tự động dọn dẹp file trên Cloudinary. Chỉ Giảng viên/Admin mới được phép.',
                security: [{ BearerAuth: [] }],
                parameters: [
                    {
                        name: 'courseId',
                        in: 'path',
                        required: true,
                        description: 'ID của lớp học',
                        schema: { type: 'string' }
                    },
                    {
                        name: 'materialId',
                        in: 'path',
                        required: true,
                        description: 'ID của tài liệu',
                        schema: { type: 'string' }
                    }
                ],
                responses: {
                    200: { description: 'Xóa thành công' },
                    403: { description: 'Không có quyền xóa' },
                    404: { description: 'Không tìm thấy tài liệu' }
                }
            }
        },
        '/api/notifications': {
            get: {
                tags: ['Notification'],
                summary: 'Lấy danh sách thông báo của user',
                description: `
                    Lấy danh sách thông báo của user đang đăng nhập, có hỗ trợ phân trang và filter.
                    
                    - Mỗi user chỉ thấy thông báo của chính mình (filter theo token).
                    - Kết quả trả về kèm \`unreadCount\` — số thông báo chưa đọc.
                    - Sắp xếp theo thời gian tạo mới nhất lên đầu.
                            `,
                security: [{ BearerAuth: [] }],
                parameters: [
                    {
                        name: 'page',
                        in: 'query',
                        schema: { type: 'integer', default: 1, minimum: 1 },
                        description: 'Trang hiện tại'
                    },
                    {
                        name: 'limit',
                        in: 'query',
                        schema: { type: 'integer', default: 20, minimum: 1 },
                        description: 'Số thông báo mỗi trang'
                    },
                    {
                        name: 'type',
                        in: 'query',
                        schema: {
                            type: 'string',
                            enum: [
                                'ASSIGNMENT_NEW',
                                'ASSIGNMENT_DEADLINE',
                                'SUBMISSION_GRADED',
                                'STUDENT_FEEDBACK',
                                'FEEDBACK_REPLIED'
                            ]
                        },
                        description: 'Lọc theo loại thông báo'
                    },
                    {
                        name: 'isRead',
                        in: 'query',
                        schema: { type: 'boolean' },
                        description: 'Lọc theo trạng thái đã đọc / chưa đọc'
                    }
                ],
                responses: {
                    200: {
                        description: 'Lấy danh sách thông báo thành công',
                        content: {
                            'application/json': {
                                example: {
                                    success: true,
                                    message: 'Lấy danh sách thông báo thành công',
                                    data: {
                                        notifications: [
                                            {
                                                _id: '6627ab1f3e4f1a0012345678',
                                                user: '65f2ab1f3e4f1a0087654321',
                                                type: 'ASSIGNMENT_NEW',
                                                title: '📚 Bài tập mới: Bài tập tuần 1',
                                                message: 'Lớp KTLT01 vừa có bài tập mới. Hạn nộp: 23:59 20/04/2026.',
                                                isRead: false,
                                                metadata: {
                                                    courseId: '65f1aa1f3e4f1a0087651111',
                                                    assignmentId: '65f1bb1f3e4f1a0087652222'
                                                },
                                                createdAt: '2026-04-01T08:00:00.000Z',
                                                updatedAt: '2026-04-01T08:00:00.000Z'
                                            }
                                        ],
                                        unreadCount: 5,
                                        pagination: {
                                            page: 1,
                                            limit: 20,
                                            total: 12,
                                            totalPages: 1
                                        }
                                    }
                                }
                            }
                        }
                    },
                    401: { $ref: '#/components/responses/UnauthorizedError' }
                }
            }
        },
 
        '/api/notifications/read-all': {
            patch: {
                tags: ['Notification'],
                summary: 'Đánh dấu tất cả thông báo là đã đọc',
                description: `
                    Đánh dấu toàn bộ thông báo chưa đọc của user đang đăng nhập thành đã đọc.
                    
                    - Trả về \`modifiedCount\` — số lượng thông báo được cập nhật.
                    - Nếu không có thông báo chưa đọc, \`modifiedCount = 0\`.
                            `,
                security: [{ BearerAuth: [] }],
                responses: {
                    200: {
                        description: 'Đánh dấu tất cả thông báo đã đọc thành công',
                        content: {
                            'application/json': {
                                example: {
                                    success: true,
                                    message: 'Đã đánh dấu 5 thông báo là đã đọc',
                                    data: {
                                        modifiedCount: 5
                                    }
                                }
                            }
                        }
                    },
                    401: { $ref: '#/components/responses/UnauthorizedError' }
                }
            }
        },
 
        '/api/notifications/{id}/read': {
            patch: {
                tags: ['Notification'],
                summary: 'Đánh dấu một thông báo là đã đọc',
                description: `
                    Đánh dấu đã đọc cho một thông báo cụ thể theo \`id\`.
                    
                    - User chỉ được đánh dấu thông báo của chính mình; nếu \`id\` không thuộc user hiện tại → 404.
                            `,
                security: [{ BearerAuth: [] }],
                parameters: [
                    {
                        name: 'id',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                        description: 'ID của thông báo (MongoDB ObjectId)'
                    }
                ],
                responses: {
                    200: {
                        description: 'Đánh dấu đã đọc thành công',
                        content: {
                            'application/json': {
                                example: {
                                    success: true,
                                    message: 'Đã đánh dấu thông báo là đã đọc',
                                    data: {
                                        _id: '6627ab1f3e4f1a0012345678',
                                        user: '65f2ab1f3e4f1a0087654321',
                                        type: 'SUBMISSION_GRADED',
                                        title: '✅ Bài tập đã được chấm điểm',
                                        message: 'Bài "Bài tập tuần 1" của bạn đã được chấm. Điểm: 8.5/10.',
                                        isRead: true,
                                        metadata: {
                                            courseId: '65f1aa1f3e4f1a0087651111',
                                            assignmentId: '65f1bb1f3e4f1a0087652222',
                                            submissionId: '65f1cc1f3e4f1a0087653333'
                                        },
                                        createdAt: '2026-04-01T08:00:00.000Z',
                                        updatedAt: '2026-04-03T10:30:00.000Z'
                                    }
                                }
                            }
                        }
                    },
                    401: { $ref: '#/components/responses/UnauthorizedError' },
                    404: { $ref: '#/components/responses/NotFoundError' }
                }
            }
        },
 
        '/api/notifications/{id}': {
            delete: {
                tags: ['Notification'],
                summary: 'Xóa một thông báo',
                description: `
                    Xóa vĩnh viễn một thông báo theo \`id\`.
                    
                    - User chỉ được xóa thông báo của chính mình; nếu \`id\` không thuộc user hiện tại → 404.
                            `,
                security: [{ BearerAuth: [] }],
                parameters: [
                    {
                        name: 'id',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                        description: 'ID của thông báo (MongoDB ObjectId)'
                    }
                ],
                responses: {
                    200: {
                        description: 'Xóa thông báo thành công',
                        content: {
                            'application/json': {
                                example: {
                                    success: true,
                                    message: 'Đã xóa thông báo',
                                    data: {
                                        deleted: true
                                    }
                                }
                            }
                        }
                    },
                    401: { $ref: '#/components/responses/UnauthorizedError' },
                    404: { $ref: '#/components/responses/NotFoundError' }
                }
            }
        },  
    },
}

export default swaggerSpec