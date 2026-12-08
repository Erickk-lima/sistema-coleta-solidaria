import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  const avisoCadastro = location.state?.mensagem;

  async function handleSubmit(e) {
    e.preventDefault();
    setErro('');
    setCarregando(true);

    try {
      const usuarioLogado = await login(email, senha);
      navigate(usuarioLogado.perfil === 'CATADOR' ? '/catador' : '/morador', {
        replace: true
      });
    } catch (err) {
      setErro(err.message);
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-logo">♻️</div>
          <h1>Coleta Solidária</h1>
          <p>Conectando Fortaleza à reciclagem consciente</p>
        </div>

        {avisoCadastro && <div className="alert alert-success">{avisoCadastro}</div>}
        {erro && <div className="alert alert-error" role="alert">{erro}</div>}

        <form className="form-stack" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">E-mail</label>
            <input
              id="email"
              type="email"
              placeholder="seuemail@exemplo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="senha">Senha</label>
            <input
              id="senha"
              type="password"
              placeholder="••••••••"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary btn-full" disabled={carregando}>
            {carregando ? 'Entrando...' : 'Entrar na plataforma'}
          </button>
        </form>

        <p className="auth-footer">
          Ainda não tem conta? <Link to="/cadastro">Cadastre-se agora</Link>
        </p>
      </div>
    </div>
  );
}