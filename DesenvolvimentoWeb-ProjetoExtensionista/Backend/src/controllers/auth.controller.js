import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import prisma from '../config/prisma.js';

const PERFIS_VALIDOS = ['MORADOR', 'CATADOR'];
const SALT_ROUNDS = 10;

export async function cadastrar(req, res) {
  try {
    const { nome, email, senha, perfil } = req.body;

    if (!nome || !email || !senha || !perfil) {
      return res.status(400).json({
        mensagem: 'Nome, e-mail, senha e perfil são obrigatórios.'
      });
    }

    const emailNormalizado = String(email).trim().toLowerCase();
    const perfilNormalizado = String(perfil).trim().toUpperCase();

    if (!PERFIS_VALIDOS.includes(perfilNormalizado)) {
      return res.status(400).json({
        mensagem: 'Perfil inválido. Use MORADOR ou CATADOR.'
      });
    }

    if (String(senha).length < 6) {
      return res.status(400).json({
        mensagem: 'A senha deve ter pelo menos 6 caracteres.'
      });
    }

    const usuarioExistente = await prisma.usuario.findUnique({
      where: { email: emailNormalizado }
    });

    if (usuarioExistente) {
      return res.status(409).json({
        mensagem: 'Este e-mail já está cadastrado.'
      });
    }

    const senhaHash = await bcrypt.hash(String(senha), SALT_ROUNDS);

    const novoUsuario = await prisma.usuario.create({
      data: {
        nome: String(nome).trim(),
        email: emailNormalizado,
        senhaHash,
        perfil: perfilNormalizado
      },
      select: {
        id: true,
        nome: true,
        email: true,
        perfil: true,
        criadoEm: true
      }
    });

    return res.status(201).json({
      mensagem: 'Usuário cadastrado com sucesso.',
      usuario: novoUsuario
    });
  } catch (error) {
    console.error('Erro no cadastro:', error);
    return res.status(500).json({
      mensagem: 'Erro interno ao cadastrar usuário.'
    });
  }
}

export async function login(req, res) {
  try {
    const { email, senha } = req.body;

    if (!email || !senha) {
      return res.status(400).json({
        mensagem: 'E-mail e senha são obrigatórios.'
      });
    }

    const emailNormalizado = String(email).trim().toLowerCase();

    const usuario = await prisma.usuario.findUnique({
      where: { email: emailNormalizado }
    });

    if (!usuario) {
      return res.status(401).json({
        mensagem: 'E-mail ou senha inválidos.'
      });
    }

    const senhaValida = await bcrypt.compare(String(senha), usuario.senhaHash);

    if (!senhaValida) {
      return res.status(401).json({
        mensagem: 'E-mail ou senha inválidos.'
      });
    }

    const payload = {
      id: usuario.id,
      perfil: usuario.perfil
    };

    const token = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || '1d'
    });

    return res.status(200).json({
      mensagem: 'Login realizado com sucesso.',
      token,
      usuario: {
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email,
        perfil: usuario.perfil
      }
    });
  } catch (error) {
    console.error('Erro no login:', error);
    return res.status(500).json({
      mensagem: 'Erro interno ao realizar login.'
    });
  }
}

export async function logout(req, res) {
  // O descarte efetivo do JWT acontece no cliente (RF03).
  return res.status(200).json({
    mensagem: 'Logout realizado com sucesso.'
  });
}

export async function perfilAtual(req, res) {
  try {
    const usuario = await prisma.usuario.findUnique({
      where: { id: req.usuario.id },
      select: {
        id: true,
        nome: true,
        email: true,
        perfil: true,
        criadoEm: true
      }
    });

    if (!usuario) {
      return res.status(404).json({
        mensagem: 'Usuário não encontrado.'
      });
    }

    return res.status(200).json({ usuario });
  } catch (error) {
    console.error('Erro ao buscar perfil:', error);
    return res.status(500).json({
      mensagem: 'Erro interno ao buscar dados do usuário.'
    });
  }
}

export async function ranking(req, res){
  try {
    const moradores = await prisma.morador.findMany({
      orderBy: [{ pontos: 'desc'}, {impacto: 'desc'}],
      take: 50,
      select: {
        pontos: true,
        impacto: true,
        usuario: {select: {id: true, nome: true}},
      },
    })
    const resposta = moradores.map(m => ({
      id: m.usuario.id,
      nome: m.usuario.nome,
      pontos: m.pontos,
      impacto: m.impacto,
    }))
    res.json(resposta);
  } catch (error) {
    console.log(error)
    return res.status(500).json({erro: 'Erro ao gerar o ranking'})
  }
}