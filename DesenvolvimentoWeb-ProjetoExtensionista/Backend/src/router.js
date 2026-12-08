import { Router } from 'express';
import authRouter from './routes/auth.router.js';
import coletaRouter from './routes/coleta.router.js';

const router = Router();

router.use('/auth', authRouter);
router.use('/coletas', coletaRouter);

export default router;