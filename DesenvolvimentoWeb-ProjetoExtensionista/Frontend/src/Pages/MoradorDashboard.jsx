import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  agendarColeta,
  buscarMinhasColetas,
  cancelarColetaPorId
} from '../services/coletaService';

const OPCOES_MATERIAIS = [
  { value: 'PLASTICO', label: 'Plástico' },
  { value: 'PAPEL', label: 'Papel' },
  { value: 'VIDRO', label: 'Vidro' },
  { value: 'METAL', label: 'Metal' },
  { value: 'ELETRONICO', label: 'Eletrônico' }
];

const LABEL_STATUS = {
  PENDENTE: 'Pendente',
  ACEITA: 'Aceita',
  CONCLUIDA: 'Concluída',
  CANCELADA: 'Cancelada'
};

export function MoradorDashboard() {
  const { usuario, token, logout } = useAuth();
  const navigate = useNavigate();

  const [endereco, setEndereco] = useState('');
  const [bairro, setBairro] = useState('');
  const [dataPreferida, setDataPreferida] = useState('');
  const [horarioPreferido, setHorarioPreferido] = useState('');
  const [materiais, setMateriais] = useState([]);

  const [coletas, setColetas] = useState([]);
  const [carregandoLista, setCarregandoLista] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');

  async function carregarColetas() {
    setCarregandoLista(true);
    try {
      const data = await buscarMinhasColetas(token);
      setColetas(data.coletas || []);
    } catch (err) {
      setErro(err.message);
    } finally {
      setCarregandoLista(false);
    }
  }

  useEffect(() => {
    carregarColetas();
  }, []);

  function toggleMaterial(valor) {
    setMateriais((prev) =>
      prev.includes(valor) ? prev.filter((item) => item !== valor) : [...prev, valor]
    );
  }

  async function handleAgendar(e) {
    e.preventDefault();
    setErro('');
    setSucesso('');

    if (materiais.length === 0) {
      setErro('Selecione ao menos um tipo de material.');
      return;
    }

    setEnviando(true);
    try {
      await agendarColeta(
        { endereco, bairro, dataPreferida, horarioPreferido, materiais },
        token
      );
      setSucesso('Coleta agendada com sucesso!');
      setEndereco('');
      setBairro('');
      setDataPreferida('');
      setHorarioPreferido('');
      setMateriais([]);
      await carregarColetas();
    } catch (err) {
      setErro(err.message);
    } finally {
      setEnviando(false);
    }
  }

  async function handleCancelar(id) {
    setErro('');
    setSucesso('');
    try {
      await cancelarColetaPorId(id, token);
      setSucesso('Coleta cancelada.');
      await carregarColetas();
    } catch (err) {
      setErro(err.message);
    }
  }

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <>
      <nav className="navbar">
        <div className="navbar-inner">
          <div className="brand">
            <span className="brand-badge">♻️</span>
            <span>Coleta Solidária</span>
          </div>
          <div className="user-bar">
            <span className="role-pill">MORADOR</span>
            <span>{usuario?.nome}</span>
            <button type="button" className="btn btn-outline" onClick={handleLogout}>
              Sair
            </button>
          </div>
        </div>
      </nav>

      <main className="container">
        <div className="page-header">
          <h1>Painel do Morador</h1>
          <p>Agende retiradas de recicláveis e acompanhe o status das suas solicitações.</p>
        </div>

        {erro && <div className="alert alert-error" role="alert">{erro}</div>}
        {sucesso && <div className="alert alert-success">{sucesso}</div>}

        <div className="dashboard-grid dashboard-grid-2col">
          {/* Formulário de Agendamento */}
          <section className="card">
            <h2 className="card-title">Agendar Nova Coleta</h2>
            <form className="form-stack" onSubmit={handleAgendar}>
              <div className="form-group">
                <label htmlFor="endereco">Endereço completo</label>
                <input
                  id="endereco"
                  type="text"
                  placeholder="Ex.: Rua das Flores, 120, Ap 302"
                  value={endereco}
                  onChange={(e) => setEndereco(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="bairro">Bairro</label>
                <input
                  id="bairro"
                  type="text"
                  placeholder="Ex.: Aldeota"
                  value={bairro}
                  onChange={(e) => setBairro(e.target.value)}
                  required
                />
              </div>

              <div className="form-row form-row-2">
                <div className="form-group">
                  <label htmlFor="dataPreferida">Data preferida</label>
                  <input
                    id="dataPreferida"
                    type="date"
                    value={dataPreferida}
                    onChange={(e) => setDataPreferida(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="horarioPreferido">Horário preferido</label>
                  <input
                    id="horarioPreferido"
                    type="text"
                    placeholder="Ex.: 08:00 - 11:00"
                    value={horarioPreferido}
                    onChange={(e) => setHorarioPreferido(e.target.value)}
                    required
                  />
                </div>
              </div>

              <fieldset className="materials-fieldset">
                <legend>Tipos de materiais</legend>
                <div className="materials-grid">
                  {OPCOES_MATERIAIS.map((item) => {
                    const ativo = materiais.includes(item.value);
                    return (
                      <label
                        key={item.value}
                        className={`material-chip ${ativo ? 'active' : ''}`}
                      >
                        <input
                          type="checkbox"
                          checked={ativo}
                          onChange={() => toggleMaterial(item.value)}
                        />
                        {item.label}
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              <button type="submit" className="btn btn-primary btn-full" disabled={enviando}>
                {enviando ? 'Agendando...' : 'Confirmar Agendamento'}
              </button>
            </form>
          </section>

          {/* Lista de Minhas Coletas */}
          <section className="card">
            <h2 className="card-title">
              <span>Minhas Solicitações</span>
              <span className="role-pill">{coletas.length} total</span>
            </h2>

            {carregandoLista ? (
              <p className="coleta-meta">Carregando coletas...</p>
            ) : coletas.length === 0 ? (
              <div className="empty-state">
                Você ainda não possui coletas agendadas. Preencha o formulário ao lado para começar!
              </div>
            ) : (
              <ul className="coleta-list">
                {coletas.map((coleta) => (
                  <li key={coleta.id} className="coleta-item">
                    <div className="coleta-item-header">
                      <span className="coleta-bairro">{coleta.bairro}</span>
                      <span className={`status-badge status-${coleta.status}`}>
                        {LABEL_STATUS[coleta.status] || coleta.status}
                      </span>
                    </div>

                    <p className="coleta-meta">{coleta.endereco}</p>
                    <p className="coleta-meta">
                      📅 {new Date(coleta.dataPreferida).toLocaleDateString('pt-BR', { timeZone: 'UTC' })} • 🕒 {coleta.horarioPreferido}
                    </p>

                    <div className="tag-list">
                      {coleta.materiais.map((mat) => (
                        <span key={mat} className="material-tag">{mat}</span>
                      ))}
                    </div>

                    {coleta.status === 'PENDENTE' && (
                      <div style={{ marginTop: '0.35rem' }}>
                        <button
                          type="button"
                          className="btn btn-danger-outline"
                          onClick={() => handleCancelar(coleta.id)}
                        >
                          Cancelar solicitação
                        </button>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </main>
    </>
  );
}