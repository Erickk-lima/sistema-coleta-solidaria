// src/Pages/MoradorDashboard.jsx
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function MoradorDashboard() {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <main className="container">
      <header>
        <h1>Área do Morador</h1>
        <button type="button" onClick={handleLogout}>Sair</button>
      </header>
      <p>Olá, <strong>{usuario?.nome}</strong> (Perfil: {usuario?.perfil}).</p>
      <p>Aqui ficarão o agendamento de coletas, acompanhamento, pontos, impacto ambiental e conteúdo educativo.</p>
    </main>
  );
}