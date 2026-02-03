import { Router } from 'express'
const router = Router()

/**
 * @swagger
 * /api/test:
 *   get:
 *     summary: Test API
 *     responses:
 *       200:
 *         description: OK
 */
router.get('/test', (req, res) => {
    res.json({ ok: true })
})


export default router
