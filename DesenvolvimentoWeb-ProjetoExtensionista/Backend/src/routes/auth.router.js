import { Router } from 'express';
import {cadastrar, login, logout, perfilAtual, ranking} from '../controllers/auth.controller.js';
import { autenticarToken } from '../middlewares/auth.middleware.js';

const router = Router();

router.post('/cadastro', cadastrar);
router.post('/login', login);
router.post('/logout', logout);
router.get('/me', autenticarToken, perfilAtual);
router.get('/usuarios/moradores/ranking', ranking);

export default router;