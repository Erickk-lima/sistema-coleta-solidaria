import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  agendarColeta,
  buscarMinhasColetas,
  cancelarColetaPorId
} from '../services/coletaService';
import {
  buscarMeuImpacto,
  buscarRankingMoradores
} from '../services/impactoService';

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
  const [impacto, setImpacto] = useState(null);
  const [ranking, setRanking] = useState([]);

  const [carregandoLista, setCarregandoLista] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');

  async function carregarTudo() {
    setCarregandoLista(true);
    try {
      const [resColetas, resImpacto, resRanking] = await Promise.all([
        buscarMinhasColetas(token),
        buscarMeuImpacto(token),
        buscarRankingMoradores(token)
      ]);
      setColetas(resColetas.coletas || []);
      setImpacto(resImpacto);
      setRanking(resRanking.ranking || []);
    } catch (err) {
      setErro(err.message);
    } finally {
      setCarregandoLista(false);
    }
  }

  useEffect(() => {
    carregarTudo();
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
      await carregarTudo();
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
      await carregarTudo();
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
            <Link className="btn btn-outline" to="/educacao">
                ♻️ Guia, Ecopontos & IA
            </Link>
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
          <p>Agende retiradas, acompanhe seu impacto ambiental e suba no ranking da reciclagem.</p>
        </div>

        {erro && <div className="alert alert-error" role="alert">{erro}</div>}
        {sucesso && <div className="alert alert-success">{sucesso}</div>}

        {/* RF12 & RF13 — Cards de Impacto Ambiental e Pontuação */}
        <section className="impact-section">
          <div className="impact-cards">
            <div className="impact-card">
              <div className="impact-card-label">Meus Pontos</div>
              <div className="impact-card-value">{impacto?.morador?.pontos ?? 0} pts</div>
              <div className="impact-card-sub">50 pts/coleta + 10 pts/kg</div>
            </div>

            <div className="impact-card">
              <div className="impact-card-label">Material Reciclado</div>
              <div className="impact-card-value">{impacto?.pesoTotalRecicladoKg ?? 0} kg</div>
              <div className="impact-card-sub">{impacto?.coletasConcluidas ?? 0} coletas concluídas</div>
            </div>

            <div className="impact-card">
              <div className="impact-card-label">CO₂ Evitado (Estimado)</div>
              <div className="impact-card-value">{impacto?.co2EvitadoKg ?? 0} kg</div>
              <div className="impact-card-sub">Equivalente em emissões evitadas</div>
            </div>
          </div>

          {impacto?.detalhamentoPorMaterial &&
            Object.keys(impacto.detalhamentoPorMaterial).length > 0 && (
              <div className="tag-list" style={{ marginBottom: '1rem' }}>
                {Object.entries(impacto.detalhamentoPorMaterial).map(([mat, dados]) => (
                  <span key={mat} className="material-tag">
                    {mat}: {dados.pesoKg} kg ({dados.co2EvitadoKg} kg CO₂ evitados)
                  </span>
                ))}
              </div>
            )}
        </section>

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

        {/* RF14 — Ranking dos Moradores */}
        <section className="card" style={{ marginTop: '1.5rem' }}>
          <h2 className="card-title">
            <span>Ranking de Moradores</span>
            <span className="role-pill">Top {ranking.length}</span>
          </h2>

          {ranking.length === 0 ? (
            <div className="empty-state">Nenhum morador pontuou ainda.</div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table className="ranking-table">
                <thead>
                  <tr>
                    <th>Posição</th>
                    <th>Morador</th>
                    <th>Coletas</th>
                    <th>Reciclado</th>
                    <th>CO₂ Evitado</th>
                    <th>Pontos</th>
                  </tr>
                </thead>
                <tbody>
                  {ranking.map((item) => {
                    const ehUsuarioAtual = item.id === usuario?.id;
                    return (
                      <tr
                        key={item.id}
                        className={ehUsuarioAtual ? 'ranking-highlight' : ''}
                      >
                        <td>
                          <span className="medal-badge">#{item.posicao}</span>
                        </td>
                        <td>
                          {item.nome} {ehUsuarioAtual ? '(Você)' : ''}
                        </td>
                        <td>{item.coletasConcluidas}</td>
                        <td>{item.pesoTotalKg} kg</td>
                        <td>{item.co2EvitadoKg} kg</td>
                        <td>
                          <strong>{item.pontos} pts</strong>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </>
  );
}