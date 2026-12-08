import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function Cadastro() {
  const { cadastrar } = useAuth();
  const navigate = useNavigate();

  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [perfil, setPerfil] = useState('MORADOR');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setErro('');
    setCarregando(true);

    try {
      await cadastrar({ nome, email, senha, perfil });
      navigate('/login', {
        state: { mensagem: 'Cadastro realizado! Faça login para continuar.' }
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
          <div className="auth-logo">🌱</div>
          <h1>Criar Conta</h1>
          <p>Escolha seu perfil para começar</p>
        </div>

        {erro && <div className="alert alert-error" role="alert">{erro}</div>}

        <form className="form-stack" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="nome">Nome completo</label>
            <input
              id="nome"
              type="text"
              placeholder="Ex.: Maria Silva"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              required
            />
          </div>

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
            <label htmlFor="senha">Senha (mínimo 6 caracteres)</label>
            <input
              id="senha"
              type="password"
              minLength={6}
              placeholder="••••••••"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="perfil">Como deseja atuar?</label>
            <select
              id="perfil"
              value={perfil}
              onChange={(e) => setPerfil(e.target.value)}
            >
              <option value="MORADOR">Morador — Quero descartar recicláveis</option>
              <option value="CATADOR">Catador — Realizo coleta e triagem</option>
            </select>
          </div>

          <button type="submit" className="btn btn-primary btn-full" disabled={carregando}>
            {carregando ? 'Cadastrando...' : 'Finalizar cadastro'}
          </button>
        </form>

        <p className="auth-footer">
          Já possui cadastro? <Link to="/login">Fazer login</Link>
        </p>
      </div>
    </div>
  );
}