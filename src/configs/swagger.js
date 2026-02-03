// src/configs/swagger.js
import {
    APP_NAME,
    NODE_ENV,
    PORT,
    APP_URL_API,
} from './index.js'

const isDev = NODE_ENV === 'development'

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
- Role-based access (Admin / Teacher / Student)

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
            url: isDev
                ? `http://localhost:${PORT}`
                : APP_URL_API,
            description: isDev ? 'Development server' : 'Production server',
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

    security: [
        {
            BearerAuth: [],
        },
    ],

    paths: {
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
    },
}

export default swaggerSpec
