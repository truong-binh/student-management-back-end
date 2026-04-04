import authRoute from './auth.route'
import courseRoute from './course.route'
import attendanceRoute from './attendance.route'
import assignmentRoute from './assignment.route'
import submissionRoute from './submission.route'
import testRoute from './test.route'
import notificationRoute from './notification.route' 
import userRoute from './user.route'
import syllabusRoute from './syllabus.route'

export default function routes(app) {
    app.use('/api/auth', authRoute)
    app.use('/api/courses', courseRoute)
    app.use('/api/courses', syllabusRoute)
    app.use('/api/attendance', attendanceRoute)
    app.use('/api/assignments', assignmentRoute)
    app.use('/api', submissionRoute)
    app.use('/api/test', testRoute)
    app.use('/api/users', userRoute)
    app.use('/api/notifications', notificationRoute)  


    app.get('/', (req, res) => {
        res.json({
            status: 'ok',
            message: 'Student Management API is running',
        })
    })
}

