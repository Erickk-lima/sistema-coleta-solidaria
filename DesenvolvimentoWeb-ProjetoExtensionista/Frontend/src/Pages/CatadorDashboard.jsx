// src/Pages/CatadorDashboard.jsx
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function CatadorDashboard() {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <main className="container">
      <header>
        <h1>Área do Catador</h1>
        <button type="button" onClick={handleLogout}>Sair</button>
      </header>
      <p>Olá, <strong>{usuario?.nome}</strong> (Perfil: {usuario?.perfil}).</p>
      <p>Aqui ficarão as coletas disponíveis por bairro, aceite/conclusão e histórico de produtividade.</p>
    </main>
  );
}