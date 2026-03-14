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
        { name: 'Attendance', description: 'Attendance APIs' },
        { name: 'Assignment', description: 'Assignment & submission' },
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
        '/api/users': {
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
            },
            post: {
                tags: ['User'],
                summary: 'Tạo mới người dùng',
                description: 'Chỉ LECTURER được phép tạo mới người dùng. Mật khẩu sẽ được hash bằng bcrypt.',
                security: [{ BearerAuth: [] }],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['userCode', 'userCodeYear', 'email', 'password', 'fullName', 'role'],
                                properties: {
                                    userCode: { type: 'string', example: 'B21DCCN002' },
                                    userCodeYear: { type: 'string', example: '2022' },
                                    email: { type: 'string', example: 'b21dccn002@stu.ptit.edu.vn' },
                                    password: { type: 'string', example: 'Password@123' },
                                    fullName: { type: 'string', example: 'Nguyen Van B' },
                                    role: { type: 'string', enum: ['STUDENT', 'LECTURER'], example: 'STUDENT' }
                                }
                            }
                        }
                    }
                },
                responses: {
                    201: {
                        description: 'Tạo người dùng thành công',
                        content: {
                            'application/json': {
                                example: {
                                    success: true,
                                    data: {
                                        id: '65f2...',
                                        userCode: 'B21DCCN002',
                                        email: 'b21dccn002@stu.ptit.edu.vn',
                                        fullName: 'Nguyen Van B',
                                        role: 'STUDENT',
                                        status: 'ACTIVE'
                                    }
                                }
                            }
                        }
                    },
                    400: { $ref: '#/components/responses/ValidationError' },
                    409: { description: 'Email hoặc mã người dùng đã tồn tại' },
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
            },
            put: {
                tags: ['User'],
                summary: 'Cập nhật thông tin người dùng',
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
        '/api/users/{id}/status': {
            patch: {
                tags: ['User'],
                summary: 'Cập nhật trạng thái ACTIVE/INACTIVE',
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
                summary: 'Tạo khóa học mới',
                description: 'Chỉ LECTURER mới được phép tạo. Thông tin giảng viên sẽ tự động lấy từ Token.',
                security: [{ BearerAuth: [] }],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['courseCode', 'courseName'],
                                properties: {
                                    courseCode: { type: 'string', example: 'INT1332' },
                                    courseName: { type: 'string', example: 'Lập trình Web' },
                                    semester: { type: 'string', example: 'Học kỳ 1 - 2026' },
                                    credits: { type: 'number', example: 3 },
                                    description: { type: 'string', example: 'Môn học này cung cấp kiến thức nền tảng về HTML, CSS, JavaScript và cách xây dựng ứng dụng web cơ bản'}
                                }
                            }
                        }
                    }
                },
                responses: {
                    201: { description: 'Tạo khóa học thành công' },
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
                    {
                        name: 'id',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' },
                        description: 'ID của khóa học (MongoDB ObjectId)'
                    }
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
                description: 'Chỉ LECTURER mới được phép cập nhật thông tin.',
                security: [{ BearerAuth: [] }],
                parameters: [
                    {
                        name: 'id',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' }
                    }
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
                    {
                        name: 'id',
                        in: 'path',
                        required: true,
                        schema: { type: 'string' }
                    }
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
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['title', 'dueDate'],
                                properties: {
                                    title: { type: 'string', example: 'Bài tập thực hành số 1' },
                                    description: { type: 'string', example: 'Sinh viên làm bài và nộp lại link Github' },
                                    fileUrl: { type: 'string', example: 'https://link-de-bai.pdf' },
                                    dueDate: { type: 'string', format: 'date-time', example: '2026-03-20T23:59:00Z' },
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
                        'application/json': {
                            schema: {
                                type: 'object',
                                properties: {
                                    title: { type: 'string', example: 'Bài tập thực hành số 1 (Đã sửa)' },
                                    description: { type: 'string', example: 'Cập nhật lại yêu cầu bài tập' },
                                    fileUrl: { type: 'string', example: 'https://link-de-bai-v2.pdf' },
                                    dueDate: { type: 'string', format: 'date-time', example: '2026-03-25T23:59:00Z' },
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
        }
    },
}

export default swaggerSpec