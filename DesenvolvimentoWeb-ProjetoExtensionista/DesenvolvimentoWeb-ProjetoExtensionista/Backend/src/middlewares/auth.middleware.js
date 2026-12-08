import jwt from 'jsonwebtoken';

export function autenticarToken(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      mensagem: 'Token de autenticação não fornecido.'
    });
  }

  const token = authHeader.split(' ')[1];

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    // payload contém no mínimo id e perfil
    req.usuario = payload;
    return next();
  } catch (error) {
    return res.status(401).json({
      mensagem: 'Token inválido ou expirado.'
    });
  }
}