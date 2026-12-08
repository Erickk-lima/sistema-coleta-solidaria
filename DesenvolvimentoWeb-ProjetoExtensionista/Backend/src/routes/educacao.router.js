import { Router } from 'express';
import { autenticarToken } from '../middlewares/auth.middleware.js';
import {
  obterGuiaSeparacao,
  obterPontosFortaleza,
  consultarAssistenteDescarte
} from '../controllers/educacao.controller.js';

const router = Router();

router.use(autenticarToken);

router.get('/guia', obterGuiaSeparacao);
router.get('/pontos', obterPontosFortaleza);
router.post('/assistente-ia', consultarAssistenteDescarte);

export default router;