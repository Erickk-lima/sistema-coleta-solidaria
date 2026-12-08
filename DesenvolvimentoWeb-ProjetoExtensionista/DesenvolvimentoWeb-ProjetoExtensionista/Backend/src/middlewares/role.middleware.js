export function autorizarPerfil(...perfisPermitidos) {
  return (req, res, next) => {
    if (!req.usuario || !req.usuario.perfil) {
      return res.status(401).json({
        mensagem: 'Usuário não autenticado.'
      });
    }

    if (!perfisPermitidos.includes(req.usuario.perfil)) {
      return res.status(403).json({
        mensagem: 'Acesso negado para este perfil de usuário.'
      });
    }

    return next();
  };
}