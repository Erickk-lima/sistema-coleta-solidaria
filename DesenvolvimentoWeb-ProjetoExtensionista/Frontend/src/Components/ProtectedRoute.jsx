import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function ProtectedRoute({ children, perfisPermitidos = [] }) {
  const { estaAutenticado, usuario } = useAuth();

  if (!estaAutenticado) {
    return <Navigate to="/login" replace />;
  }

  if (perfisPermitidos.length > 0 && !perfisPermitidos.includes(usuario.perfil)) {
    const destinoPadrao = usuario.perfil === 'CATADOR' ? '/catador' : '/morador';
    return <Navigate to={destinoPadrao} replace />;
  }

  return children;
}