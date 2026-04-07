import cron from 'node-cron'
import Assignment from '../models/assignment'
import { notifyAssignmentDeadline } from '../app/services/notification.service'

/**
 * Cron job chạy mỗi ngày lúc 8:00 sáng
 * Tìm các bài tập hết hạn trong vòng 24h tới và gửi thông báo cho SV chưa nộp
 */
function startDeadlineReminderJob() {
    // '0 1 * * *' = 8:00 AM mỗi ngày + múi giờ
    cron.schedule('0 1 * * *', async () => {
        console.log('[Cron] Running deadline reminder job...')

        try {
            const now = new Date()
            const in24h = new Date(now.getTime() + 24 * 60 * 60 * 1000)

            // Tìm các assignment sắp hết hạn trong 24h tới
            const upcomingAssignments = await Assignment.find({
                dueDate: { $gte: now, $lte: in24h },
            }).lean()

            console.log(`[Cron] Found ${upcomingAssignments.length} assignments near deadline`)

            for (const assignment of upcomingAssignments) {
                await notifyAssignmentDeadline(assignment._id)
            }

            console.log('[Cron] Deadline reminder job completed.')
        } catch (err) {
            console.error('[Cron] Deadline reminder job failed:', err)
        }
    })

    console.log('[Cron] Deadline reminder job scheduled (daily at 8:00 AM)')
}

export default function startAllJobs() {
    startDeadlineReminderJob()
}