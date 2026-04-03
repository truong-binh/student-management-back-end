import sourceMapSupport from 'source-map-support'
import { spawn } from 'child_process'
import createApp from '.'
import { mongodb } from './configs'
import executeScheduledTasks from './tasks'
import { getInterfaceIp } from './utils/helpers'
import startAllJobs from './tasks'

// Enable source maps
sourceMapSupport.install()

const host = process.env.HOST || '0.0.0.0'
const port = parseInt(process.env.PORT, 10) || 5000

async function bootstrap() {
    try {
    // Connect DB FIRST
        await mongodb.connect()
        console.log('✅ Database connection successful!')

        const app = createApp()

        startAllJobs()

        app.listen(port, host, async () => {
            let displayHostname = host

            if (['0.0.0.0', '::'].includes(host)) {
                displayHostname =
          host === '0.0.0.0'
              ? await getInterfaceIp('IPv4')
              : await getInterfaceIp('IPv6')
            }

            if (displayHostname.includes(':')) {
                displayHostname = `[${displayHostname}]`
            }

            console.log(
                `🚀 Server running at http://${displayHostname}:${port} (${app.settings.env})`
            )
        })

        // Scheduled tasks
        executeScheduledTasks()
    } catch (error) {
        console.error('❌ Failed to start server:', error)
        process.exit(1)
    }
}

bootstrap()


// ESLint auto fix (optional)
if (process.env.__ESLINT__ === 'true') {
    const eslintProcess = spawn(
        'npm',
        ['run', 'lint:fix', '--silent'],
        { stdio: 'inherit', shell: true }
    )

    eslintProcess.on('close', (code) => {
        if (code !== 0) process.exit(1)
    })
}
