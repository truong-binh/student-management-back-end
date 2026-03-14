import mammoth from 'mammoth'
import Submission from '../../models/submission'
import Assignment from '../../models/assignment'
import CourseStudent from '../../models/course-student'
import {abort} from '@/utils/helpers'
import {OPENAI_API_KEY, OPENAI_MODEL} from '@/configs'

// Hàm helper parse PDF - lazy import để tránh lỗi DOMMatrix lúc startup
async function extractPdfText(buffer) {
    const pdfjsLib = await import('pdfjs-dist/legacy/build/pdf.mjs')
    const pdfjs = pdfjsLib.default ?? pdfjsLib 
    const loadingTask = pdfjs.getDocument({
        data: new Uint8Array(buffer),
        useSystemFonts: true,
        disableFontFace: true,
        isEvalSupported: false,
    })
    const pdf = await loadingTask.promise
    let text = ''
    for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i)
        const content = await page.getTextContent()
        text += content.items.map(item => item.str).join(' ') + '\n'
    }
    return text
}

class SubmissionService {
    async createSubmission({assignmentId, studentId, file}) {
        const assignment = await Assignment.findById(assignmentId)
        if (!assignment) {
            abort(404, 'Bài tập không tồn tại')
        }

        // Kiểm tra sinh viên có thuộc khóa học của bài tập không
        const isInCourse = await CourseStudent.exists({
            course: assignment.course,
            student: studentId,
        })

        if (!isInCourse) {
            abort(403, 'Bạn không thuộc lớp học của bài tập này')
        }

        if (!file || !file.path) {
            abort(400, 'File không hợp lệ')
        }

        try {
            const submission = await Submission.create({
                assignment: assignmentId,
                student: studentId,
                fileUrl: file.path,
                fileName: file.originalname, 
                status: 'SUBMITTED',
            })

            return submission
        } catch (error) {
            // Duplicate key: sinh viên đã nộp bài cho assignment này
            if (error.code === 11000) {
                abort(409, 'Bạn đã nộp bài cho bài tập này rồi')
            }
            throw error
        }
    }

    async getSubmissionsByAssignment({assignmentId}) {
        const submissions = await Submission.find({assignment: assignmentId})
            .populate('student', 'fullName email userCode')
            .sort({createdAt: -1})

        return submissions
    }

    async getSubmissionDetail({submissionId}) {
        const submission = await Submission.findById(submissionId)
            .populate('student', 'fullName email userCode')
            .populate('assignment', 'title description dueDate')

        if (!submission) {
            abort(404, 'Bài nộp không tồn tại')
        }

        return submission
    }

    async getMySubmissions({studentId}) {
        const submissions = await Submission.find({student: studentId})
            .populate('assignment', 'title description dueDate course')
            .sort({createdAt: -1})

        return submissions
    }

    async gradeSubmissionAI({submissionId}) {
        const submission = await Submission.findById(submissionId)
            .populate('assignment', 'title description maxScore')
            .populate('student', 'fullName email userCode')

        if (!submission) {
            abort(404, 'Bài nộp không tồn tại')
        }

        const apiKey = OPENAI_API_KEY || process.env.OPENAI_API_KEY
        if (!apiKey) {
            abort(500, 'Thiếu cấu hình OPENAI_API_KEY')
        }

        const fileUrl = submission.fileUrl
        const lower = (submission.fileName || submission.fileUrl || '').toLowerCase()

        const textExtensions = ['.txt', '.js', '.ts', '.tsx', '.py', '.java', '.c', '.cpp', '.json', '.md']
        const pdfExtensions = ['.pdf']
        const docxExtensions = ['.docx', '.doc']

        const supportedExtensions = [...textExtensions, ...pdfExtensions, ...docxExtensions]
        const matchedExt = supportedExtensions.find((ext) => lower.endsWith(ext))

        if (!matchedExt) {
            abort(400, 'Chỉ hỗ trợ chấm tự động cho file text/code, PDF và DOCX')
        }

        const fileRes = await fetch(fileUrl)
        if (!fileRes.ok) {
            abort(500, 'Không tải được file bài nộp để chấm điểm')
        }

        let studentText = ''

        if (pdfExtensions.includes(matchedExt)) {
            // PDF: đọc buffer rồi parse
            const arrayBuffer = await fileRes.arrayBuffer()
            const buffer = Buffer.from(arrayBuffer)
            studentText = await extractPdfText(buffer)
        } else if (docxExtensions.includes(matchedExt)) {
            // DOCX: đọc buffer rồi extract text
            const arrayBuffer = await fileRes.arrayBuffer()
            const buffer = Buffer.from(arrayBuffer)
            const result = await mammoth.extractRawText({buffer})
            studentText = result.value
        } else {
            // Text/code thuần
            studentText = await fileRes.text()
        }

        const assignment = submission.assignment || {}
        const maxScore = typeof assignment.maxScore === 'number' ? assignment.maxScore : 10

        const prompt =
            'Bạn là giảng viên chấm bài lập trình.\n\n' +
            'Thông tin bài tập:\n' +
            `- Tiêu đề: ${assignment.title || ''}\n` +
            `- Mô tả: ${assignment.description || ''}\n` +
            `- Thang điểm tối đa: ${maxScore}\n\n` +
            'Nội dung bài nộp của sinh viên (dạng text):\n' +
            '----------------------\n' +
            `${studentText.slice(0, 6000)}\n` +
            '----------------------\n\n' +
            'Yêu cầu:\n' +
            `- Đưa ra điểm số từ 0 đến ${maxScore} dựa trên mức độ đúng yêu cầu, chất lượng code/nội dung.\n` +
            '- Viết feedback ngắn gọn (1-3 câu) bằng tiếng Việt.\n' +
            '- Trả về đúng định dạng JSON, không kèm giải thích thêm, dạng:\n' +
            '  {"score": 8.5, "feedback": "Nhận xét ..."}'

        const model = OPENAI_MODEL || 'gpt-4o-mini'

        const aiRes = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${apiKey}`,
            },
            body: JSON.stringify({
                model,
                messages: [
                    {
                        role: 'user',
                        content: prompt,
                    },
                ],
                temperature: 0.2,
            }),
        })

        if (!aiRes.ok) {
            abort(500, 'Không gọi được AI để chấm điểm')
        }

        const aiData = await aiRes.json()
        const content = aiData?.choices?.[0]?.message?.content?.trim() || ''

        let score = null
        let feedback = ''

        try {
            const parsed = JSON.parse(content)
            score = typeof parsed.score === 'number' ? parsed.score : null
            feedback = typeof parsed.feedback === 'string' ? parsed.feedback : content
        } catch (_e) {
            feedback = content
        }

        if (typeof score !== 'number' || Number.isNaN(score)) {
            score = 0
        }

        if (score < 0) score = 0
        if (score > maxScore) score = maxScore

        submission.score = score
        submission.aiFeedback = feedback
        submission.status = 'GRADED'
        submission.gradedAt = new Date()

        await submission.save()

        return submission
    }
}

export default new SubmissionService()
