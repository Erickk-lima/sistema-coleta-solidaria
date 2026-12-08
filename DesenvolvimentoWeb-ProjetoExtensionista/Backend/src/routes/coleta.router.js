import { Router } from 'express';
import { autenticarToken } from '../middlewares/auth.middleware.js';
import { autorizarPerfil } from '../middlewares/role.middleware.js';
import {
  criarColeta,
  listarMinhasColetas,
  cancelarColeta,
  listarColetasDisponiveis,
  listarColetasAceitasCatador,
  aceitarColeta,
  concluirColeta,
  historicoCatador
} from '../controllers/coleta.controller.js';

const router = Router();

router.use(autenticarToken);

// Módulo 2 — Morador
router.post('/', autorizarPerfil('MORADOR'), criarColeta);
router.get('/minhas', autorizarPerfil('MORADOR'), listarMinhasColetas);
router.patch('/:id/cancelar', autorizarPerfil('MORADOR'), cancelarColeta);

// Módulo 3 — Catador
router.get('/disponiveis', autorizarPerfil('CATADOR'), listarColetasDisponiveis);
router.get('/aceitas', autorizarPerfil('CATADOR'), listarColetasAceitasCatador);
router.patch('/:id/aceitar', autorizarPerfil('CATADOR'), aceitarColeta);
router.patch('/:id/concluir', autorizarPerfil('CATADOR'), concluirColeta);
router.get('/historico', autorizarPerfil('CATADOR'), historicoCatador);

export default router;