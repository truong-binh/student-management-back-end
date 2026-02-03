import cors from 'cors'
import { APP_URL_CLIENT } from '@/configs'

export default cors({
    origin: APP_URL_CLIENT,
    credentials: true,
})
