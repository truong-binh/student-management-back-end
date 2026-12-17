import mammoth from 'mammoth'
import path from 'path'
import Submission from '../../models/submission'
import Assignment from '../../models/assignment'
import CourseStudent from '../../models/course-student'
import {abort} from '@/utils/helpers'
import {OPENAI_API_KEY} from '@/configs'
import Course from '../../models/course'
import {
    notifyStudentFeedback,
    notifySubmissionGraded,
    notifyFeedbackReplied,
} from './notification.service' 

function extractPdfText(buffer) {
    return new Promise((resolve, reject) => {
        const PDFParser = require('pdf2json')
        const parser = new PDFParser()

        parser.on('pdfParser_dataReady', (data) => {
            try {
                const text = data.Pages
                    .flatMap(page => page.Texts)
                    .map(t => decodeURIComponent(t.R.map(r => r.T).join('')))
                    .join(' ')
                resolve(text)
            } catch (e) {
                reject(e)
            }
        })

        parser.on('pdfParser_dataError', (err) => {
            reject(new Error(err.parserError))
        })

        parser.parseBuffer(buffer)
    })
}

const TEXT_EXTENSIONS = ['.txt', '.js', '.ts', '.tsx', '.py', '.java', '.c', '.cpp', '.json', '.md']
const PDF_EXTENSIONS  = ['.pdf']
const DOCX_EXTENSIONS = ['.docx', '.doc']
const SUPPORTED_EXTENSIONS = [...TEXT_EXTENSIONS, ...PDF_EXTENSIONS, ...DOCX_EXTENSIONS]

async function extractTextFromFileItem({ fileUrl, fileName }) {
    const ext = path.extname(fileName || fileUrl || '').toLowerCase()
    const matchedExt = SUPPORTED_EXTENSIONS.includes(ext)

    if (!matchedExt) {
        return { text: null, unsupported: true, ext: ext.replace('.', '') }
    }

    const fileRes = await fetch(fileUrl)
    if (!fileRes.ok) {
        return { text: null, fetchFailed: true }
    }

    let text = ''
    if (PDF_EXTENSIONS.includes(ext)) {
        const buffer = Buffer.from(await fileRes.arrayBuffer())
        text = await extractPdfText(buffer)
    } else if (DOCX_EXTENSIONS.includes(ext)) {
        const buffer = Buffer.from(await fileRes.arrayBuffer())
        const result = await mammoth.extractRawText({ buffer })
        text = result.value
    } else {
        text = await fileRes.text()
    }

    return { text, unsupported: false, fetchFailed: false }
}

async function getSubmissionAndVerifyLecturer(submissionId, lecturerId) {
    const submission = await Submission.findById(submissionId)
        .populate('assignment', 'title description dueDate maxScore fileUrl courseId')
        .populate('student', 'fullName email userCode')

    if (!submission) {
        abort(404, 'Bài nộp không tồn tại')
    }

    const course = await Course.findById(submission.assignment.courseId).lean()
    if (!course) {
        abort(404, 'Khóa học của bài tập này đã bị xóa')
    }

    if (course.lecturerId.toString() !== lecturerId.toString()) {
        abort(403, 'Bạn không phải giảng viên của khóa học này')
    }

    return submission
}

// Thêm hàm helper mới (đặt cạnh getSubmissionAndVerifyLecturer hiện có):
async function getSubmissionAndVerifyAccess(submissionId, user) {
    const userId = user.id || user._id
    const role = user.role?.toUpperCase()

    const submission = await Submission.findById(submissionId)
        .populate('assignment', 'title description dueDate maxScore fileUrl courseId')
        .populate('student', 'fullName email userCode')

    if (!submission) {
        abort(404, 'Bài nộp không tồn tại')
    }

    if (role === 'LECTURER') {
        // Giảng viên: phải là chủ khóa học
        const course = await Course.findById(submission.assignment.courseId).lean()
        if (!course) {
            abort(404, 'Khóa học của bài tập này đã bị xóa')
        }
        if (course.lecturerId.toString() !== userId.toString()) {
            abort(403, 'Bạn không phải giảng viên của khóa học này')
        }
    } else if (role === 'STUDENT') {
        // Sinh viên: chỉ được chấm bài của chính mình
        if (submission.student._id.toString() !== userId.toString()) {
            abort(403, 'Bạn chỉ có thể chấm điểm bài nộp của chính mình')
        }
    } else {
        abort(403, 'Bạn không có quyền thực hiện thao tác này')
    }

    return submission
}

class SubmissionService {
    async createSubmission({ assignmentId, studentId, files }) {
        const assignment = await Assignment.findById(assignmentId)
        if (!assignment) {
            abort(404, 'Bài tập không tồn tại')
        }
 
        const isInCourse = await CourseStudent.exists({
            course: assignment.courseId,
            student: studentId,
        })
        if (!isInCourse) {
            abort(403, 'Bạn không thuộc lớp học của bài tập này')
        }
 
        // ── THAY ĐỔI: validate files array thay vì single file ──
        if (!files || files.length === 0) {
            abort(400, 'Vui lòng upload ít nhất 1 file')
        }
 
        // Map multer files → schema FileItemSchema
        const fileList = files.map((f) => ({
            fileUrl: f.path,
            fileName: f.originalname,
        }))
 
        try {
            const submission = await Submission.create({
                assignment: assignmentId,
                student: studentId,
                files: fileList,        // ← lưu array nhiều file
                status: 'SUBMITTED',
            })
 
            return submission
        } catch (error) {
            if (error.code === 11000) {
                abort(409, 'Bạn đã nộp bài cho bài tập này rồi')
            }
            throw error
        }
    }

    async getSubmissionsByAssignment({assignmentId, lecturerId}) {
        const assignment = await Assignment.findById(assignmentId).lean()
        if (!assignment) {
            abort(404, 'Bài tập không tồn tại')
        }

        const course = await Course.findById(assignment.courseId).lean()
        if (!course) {
            abort(404, 'Khóa học của bài tập này đã bị xóa')
        }

        if (course.lecturerId.toString() !== lecturerId.toString()) {
            abort(403, 'Bạn không phải giảng viên của khóa học này')
        }

        return Submission.find({assignment: assignmentId})
            .populate('student', 'fullName email userCode')
            .sort({createdAt: -1})
    }

    async getSubmissionDetail({submissionId, lecturerId}) {
        const submission = await getSubmissionAndVerifyLecturer(submissionId, lecturerId)
        return submission
    }

    async getMySubmissions({ studentId }) {
        const submissions = await Submission.find({ student: studentId })
            .populate({
                path: 'assignment',
                select: 'title description dueDate maxScore fileUrl courseId',
                populate: {
                    path: 'courseId',
                    select: 'courseCode courseName semester credits lecturerId',
                    populate: {
                        path: 'lecturerId',
                        select: 'fullName email',
                    },
                },
            })
            .sort({ createdAt: -1 })

        return submissions
    }

    async gradeSubmissionAI({ submissionId, user }) {
        const submission = await getSubmissionAndVerifyAccess(submissionId, user)
 
        if (submission.status === 'GRADED') {
            abort(400, 'Bài nộp này đã được chấm điểm rồi')
        }
 
        const apiKey = OPENAI_API_KEY || process.env.OPENAI_API_KEY
        if (!apiKey) {
            abort(500, 'Thiếu cấu hình OPENAI_API_KEY')
        }
 
        // ── THAY ĐỔI: hỗ trợ cả schema cũ (fileUrl) lẫn schema mới (files[]) ─
        const fileList =
            submission.files && submission.files.length > 0
                ? submission.files
                : submission.fileUrl
                    ? [{ fileUrl: submission.fileUrl, fileName: submission.fileName || '' }]
                    : []
 
        if (fileList.length === 0) {
            abort(400, 'Bài nộp không có file nào để chấm')
        }
 
        // ── Extract text từ từng file, ghép lại ────────────────────────────
        const MAX_CHARS_PER_FILE = Math.floor(6000 / fileList.length) // chia đều budget
        const allStudentTexts = []
        let hasReadableFile = false
 
        for (const [index, fileItem] of fileList.entries()) {
            const label = `File ${index + 1}${fileItem.fileName ? ': ' + fileItem.fileName : ''}`
            const { text, unsupported, fetchFailed, ext } = await extractTextFromFileItem(fileItem)
 
            if (unsupported) {
                allStudentTexts.push(`### ${label}\n[Định dạng .${ext} không hỗ trợ chấm tự động — bỏ qua]`)
            } else if (fetchFailed) {
                allStudentTexts.push(`### ${label}\n[Không tải được file — bỏ qua]`)
            } else {
                allStudentTexts.push(`### ${label}\n${(text || '').slice(0, MAX_CHARS_PER_FILE)}`)
                hasReadableFile = true
            }
        }
 
        if (!hasReadableFile) {
            abort(400, 'Không đọc được nội dung từ bất kỳ file nào. Chỉ hỗ trợ: text/code, PDF, DOCX')
        }
 
        const studentText = allStudentTexts.join('\n\n---\n\n')
 
        // ── Đọc nội dung đề bài (file đính kèm của assignment nếu có) ───────
        const assignment = submission.assignment || {}
        const maxScore = typeof assignment.maxScore === 'number' ? assignment.maxScore : 10
 
        let assignmentFileText = ''
        if (assignment.fileUrl) {
            try {
                const assignmentFileRes = await fetch(assignment.fileUrl)
                if (assignmentFileRes.ok) {
                    const lowerUrl = assignment.fileUrl.toLowerCase()
                    if (lowerUrl.endsWith('.pdf')) {
                        const buf = Buffer.from(await assignmentFileRes.arrayBuffer())
                        assignmentFileText = await extractPdfText(buf)
                    } else if (lowerUrl.endsWith('.docx') || lowerUrl.endsWith('.doc')) {
                        const buf = Buffer.from(await assignmentFileRes.arrayBuffer())
                        const result = await mammoth.extractRawText({ buffer: buf })
                        assignmentFileText = result.value
                    } else {
                        assignmentFileText = await assignmentFileRes.text()
                    }
                }
            } catch (_e) {
                // Không fetch được file đề bài → vẫn chấm bằng title + description
            }
        }
 
        // ── Build prompt ────────────────────────────────────────────────────
        const fileCountNote =
            fileList.length > 1
                ? `Sinh viên nộp ${fileList.length} file. Hãy đánh giá tổng thể tất cả các file.\n\n`
                : ''
 
        const prompt =
            'Bạn là giảng viên đại học chấm bài nghiêm túc, chi tiết và tận tâm.\n\n' +
            '## THÔNG TIN BÀI TẬP\n' +
            `- Tiêu đề: ${assignment.title || '(không có)'}\n` +
            `- Mô tả/Yêu cầu: ${assignment.description || '(không có)'}\n` +
            `- Thang điểm tối đa: ${maxScore}\n` +
            (assignmentFileText
                ? '\n## NỘI DUNG ĐỀ BÀI (file đính kèm)\n' +
                  '---\n' +
                  `${assignmentFileText.slice(0, 3000)}\n` +
                  '---\n'
                : '') +
            '\n## BÀI NỘP CỦA SINH VIÊN\n' +
            fileCountNote +
            '---\n' +
            `${studentText}\n` +
            '---\n\n' +
            '## NHIỆM VỤ CHẤM BÀI\n' +
            'Hãy chấm bài theo đúng tiêu chí của một giảng viên đại học:\n\n' +
            '1. **Phân tích từng yêu cầu** trong đề bài và đối chiếu với bài nộp.\n' +
            '2. **Chỉ ra lỗi cụ thể**: đề cập đúng tên hàm, biến, dòng code, đoạn văn, hoặc phần nào sai/thiếu.\n' +
            '3. **Giải thích tại sao** phần đó sai (sai logic, sai cú pháp, thiếu xử lý, v.v.).\n' +
            '4. **Gợi ý sửa** cụ thể: viết ví dụ code hoặc cách viết lại đúng.\n' +
            '5. **Ghi nhận điểm tốt** nếu có (cấu trúc rõ ràng, logic đúng, v.v.).\n\n' +
            'Trả về JSON **đúng định dạng sau, không thêm bất kỳ text nào bên ngoài JSON**:\n' +
            '{\n' +
            '  "score": <số thực từ 0 đến ' + maxScore + '>,\n' +
            '  "summary": "<Nhận xét tổng quan 1-2 câu về bài làm>",\n' +
            '  "strengths": ["<điểm tốt 1>", "<điểm tốt 2>"],\n' +
            '  "errors": [\n' +
            '    {\n' +
            '      "location": "<tên hàm/biến/dòng/phần cụ thể>",\n' +
            '      "line": <số dòng (kiểu Number)>,\n' +
            '      "snippet": "<đoạn mã cụ thể gây lỗi>",\n' +
            '      "issue": "<mô tả lỗi>",\n' +
            '      "suggestion": "<cách sửa cụ thể, kèm ví dụ nếu cần>"\n' +
            '    }\n' +
            '  ],\n' +
            '  "feedback": "<Phản hồi tổng hợp đầy đủ bằng tiếng Việt, bao gồm điểm mạnh, lỗi và hướng cải thiện>"\n' +
            '}'
 
        // ── Gọi AI ──────────────────────────────────────────────────────────
        const aiRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${apiKey}`,
            },
            body: JSON.stringify({
                // llama-3.3-70b-versatile đã bị Groq gỡ (model_not_found); cho phép đổi qua env
                model: process.env.GROQ_MODEL || 'openai/gpt-oss-120b',
                messages: [{ role: 'user', content: prompt }],
                temperature: 0.2,
            }),
        })
 
        if (!aiRes.ok) {
            const errBody = await aiRes.json()
            console.error('Groq error:', errBody)
            abort(500, 'Không gọi được AI để chấm điểm')
        }
 
        // ── Parse response AI ────────────────────────────────────────────────
        const aiData = await aiRes.json()
        const content = aiData?.choices?.[0]?.message?.content?.trim() || ''
 
        let score = null
        let feedback = ''
        let aiFeedbackData = null
 
        try {
            const cleaned = content.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim()
            const parsed = JSON.parse(cleaned)
 
            score = typeof parsed.score === 'number' ? parsed.score : null
 
            const parts = []
            if (parsed.summary) parts.push(parsed.summary)
 
            if (parsed.strengths?.length) {
                parts.push('\n✅ Điểm tốt:\n' + parsed.strengths.map((s) => `• ${s}`).join('\n'))
            }
 
            if (parsed.errors?.length) {
                parts.push(
                    '\n❌ Lỗi cần sửa:\n' +
                    parsed.errors
                        .map(
                            (e) =>
                                // Thêm số dòng vào bản text để sinh viên xem nhanh
                                `• [${e.location} - Dòng ${e.line}] ${e.issue}${
                                    e.suggestion ? '\n  → Gợi ý: ' + e.suggestion : ''
                                }`
                        )
                        .join('\n')
                )
            }
 
            feedback = parts.length > 0 ? parts.join('\n') : parsed.feedback || content
 
            delete parsed.score
            aiFeedbackData = parsed
        } catch (_e) {
            feedback = content
        }
 
        if (typeof score !== 'number' || Number.isNaN(score)) score = 0
        if (score < 0) score = 0
        if (score > maxScore) score = maxScore
 
        submission.score = score
        submission.aiFeedback = feedback
        submission.aiFeedbackData = aiFeedbackData
        submission.status = 'GRADED'
        submission.gradedAt = new Date()
 
        await submission.save()
 
        notifySubmissionGraded({
            submissionId: submission._id,
            studentId: submission.student,
            assignmentId: submission.assignment,
            score: submission.score,
        }).catch((err) => console.error('[Notification] notifySubmissionGraded failed:', err))
 
        return submission
    }

    async getNotSubmittedStudents({assignmentId}) {
        const assignment = await Assignment.findById(assignmentId)
        if (!assignment) abort(404, 'Bài tập không tồn tại')

        const courseStudents = await CourseStudent.find({
            course: assignment.courseId,
        }).populate('student', 'fullName email userCode')

        const submissions = await Submission.find({
            assignment: assignmentId,
        }).select('student')

        const submittedIds = new Set(submissions.map(s => s.student.toString()))

        const notSubmitted = courseStudents
            .filter(cs => !submittedIds.has(cs.student._id.toString()))
            .map(cs => cs.student)

        return notSubmitted
    }

    
    // LUỒNG SUBMISSION FEEDBACK (KHIẾU NẠI ĐIỂM)
    

    async submitFeedback({ submissionId, studentId, content }) {
        if (!content || content.trim().length === 0) {
            abort(400, 'Nội dung phản hồi không được để trống')
        }
        if (content.trim().length > 1000) {
            abort(400, 'Nội dung phản hồi không được vượt quá 1000 ký tự')
        }

        const submission = await Submission.findById(submissionId)
            .populate('student', 'fullName')

        if (!submission) abort(404, 'Bài nộp không tồn tại')

        if (submission.student._id.toString() !== studentId.toString()) {
            abort(403, 'Bạn chỉ được phản hồi cho bài nộp của chính mình')
        }

        if (submission.status !== 'GRADED') {
            abort(400, 'Chỉ có thể phản hồi khi bài nộp đã được chấm điểm')
        }

        submission.studentFeedback = {
            content: content.trim(),
            submittedAt: new Date()
        }
        submission.feedbackStatus = 'PENDING'

        await submission.save()

        notifyStudentFeedback({
            submissionId: submission._id,
            studentName: submission.student.fullName, 
            assignmentId: submission.assignment,
        }).catch((err) => console.error('[Notification] notifyStudentFeedback failed:', err))

        return submission
    }

    async revokeFeedback({ submissionId, studentId }) {
        const submission = await Submission.findById(submissionId)
        if (!submission) abort(404, 'Bài nộp không tồn tại')

        if (submission.student.toString() !== studentId.toString()) {
            abort(403, 'Bạn chỉ được thu hồi phản hồi của chính mình')
        }

        if (submission.feedbackStatus === 'RESOLVED') {
            abort(400, 'Giảng viên đã trả lời, không thể thu hồi phản hồi này nữa')
        }

        submission.studentFeedback = null
        submission.feedbackStatus = 'NONE'

        await submission.save()
        return submission
    }

    async replyFeedback({ submissionId, lecturerId, content }) {
        if (!content || content.trim().length === 0) {
            abort(400, 'Nội dung trả lời không được để trống')
        }
        if (content.trim().length > 1000) {
            abort(400, 'Nội dung trả lời không được vượt quá 1000 ký tự')
        }

        const submission = await getSubmissionAndVerifyLecturer(submissionId, lecturerId)

        if (submission.feedbackStatus === 'NONE') {
            abort(400, 'Sinh viên chưa gửi phản hồi cho bài nộp này')
        }

        submission.lecturerReply = {
            content: content.trim(),
            repliedAt: new Date()
        }

        notifyFeedbackReplied({
            submissionId: submission._id,
            studentId: submission.student,
            assignmentId: submission.assignment,
        }).catch((err) => console.error('[Notification] notifyFeedbackReplied failed:', err))

        submission.feedbackStatus = 'RESOLVED'

        await submission.save()
        return submission
    }

    async adjustScore({ submissionId, lecturerId, newScore }) {
        // 1. Validate score
        if (newScore === null || typeof newScore === 'undefined') {
            abort(400, 'Điểm mới không được để trống')
        }
    
        const parsedScore = Number(newScore)
        if (isNaN(parsedScore) || parsedScore < 0) {
            abort(400, 'Điểm không hợp lệ')
        }
    
        // 2. Lấy submission + verify GV là chủ khóa học
        const submission = await getSubmissionAndVerifyLecturer(submissionId, lecturerId)
    
        // 3. Bài phải đã được chấm
        if (submission.status !== 'GRADED') {
            abort(400, 'Bài nộp chưa được chấm điểm')
        }
    
        // 4. Validate không vượt maxScore
        const maxScore = submission.assignment?.maxScore ?? 10
        if (parsedScore > maxScore) {
            abort(400, `Điểm không được vượt quá điểm tối đa (${maxScore})`)
        }
    
        const oldScore = submission.score
    
        // 5. Cập nhật điểm
        submission.score = parsedScore
        submission.gradedAt = new Date()
    
        await submission.save()
    
        return {
            submission,
            adjusted: { oldScore, newScore: parsedScore },
        }
    }

    async getFeedbacksByAssignment({ assignmentId, lecturerId }) {
        const assignment = await Assignment.findById(assignmentId).lean()
        if (!assignment) {
            abort(404, 'Bài tập không tồn tại')
        }

        const course = await Course.findById(assignment.courseId).lean()
        if (!course) {
            abort(404, 'Khóa học của bài tập này đã bị xóa')
        }

        if (course.lecturerId.toString() !== lecturerId.toString()) {
            abort(403, 'Bạn không phải giảng viên của khóa học này')
        }

        const feedbacks = await Submission.find({ 
            assignment: assignmentId,
            feedbackStatus: { $ne: 'NONE' }
        }).populate('student', 'fullName email userCode').sort({ feedbackStatus: 1, 'studentFeedback.submittedAt': -1 })

        return feedbacks
    }
}
export default new SubmissionService()