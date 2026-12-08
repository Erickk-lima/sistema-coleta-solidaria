import { Router } from 'express';
import { autenticarToken } from '../middlewares/auth.middleware.js';
import { autorizarPerfil } from '../middlewares/role.middleware.js';
import {
  obterMeuImpacto,
  obterRankingMoradores
} from '../controllers/impacto.controller.js';

const router = Router();

router.use(autenticarToken);

router.get('/meu', autorizarPerfil('MORADOR'), obterMeuImpacto);
router.get('/ranking', obterRankingMoradores);

export default router;