import { Router } from 'express';
import authRouter from './routes/auth.router.js';
import coletaRouter from './routes/coleta.router.js';
import impactoRouter from './routes/impacto.router.js';
import educacaoRouter from './routes/educacao.router.js';

const router = Router();

router.use('/auth', authRouter);
router.use('/coletas', coletaRouter);
router.use('/impacto', impactoRouter);
router.use('/educacao', educacaoRouter);

export default router;