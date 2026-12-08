import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  buscarColetasDisponiveis,
  buscarColetasAceitas,
  aceitarColetaPorId,
  concluirColetaPorId,
  buscarHistoricoCatador
} from '../services/coletaService';

export function CatadorDashboard() {
  const { usuario, token, logout } = useAuth();
  const navigate = useNavigate();

  const [filtroBairro, setFiltroBairro] = useState('');
  const [disponiveis, setDisponiveis] = useState([]);
  const [aceitas, setAceitas] = useState([]);
  const [pesosPorColeta, setPesosPorColeta] = useState({});
  const [historico, setHistorico] = useState([]);
  const [totalGeralKg, setTotalGeralKg] = useState(0);
  const [totaisPorMaterial, setTotaisPorMaterial] = useState({});

  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');

  async function carregarDados(bairroAtual = filtroBairro) {
    setCarregando(true);
    setErro('');
    try {
      const [resDisp, resAceitas, resHist] = await Promise.all([
        buscarColetasDisponiveis(bairroAtual, token),
        buscarColetasAceitas(token),
        buscarHistoricoCatador(token)
      ]);

      setDisponiveis(resDisp.coletas || []);
      setAceitas(resAceitas.coletas || []);
      setHistorico(resHist.historico || []);
      setTotalGeralKg(resHist.totalGeralKg || 0);
      setTotaisPorMaterial(resHist.totaisPorMaterial || {});
    } catch (err) {
      setErro(err.message);
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarDados('');
  }, []);

  function handleFiltrar(e) {
    e.preventDefault();
    carregarDados(filtroBairro);
  }

  function handleLimparFiltro() {
    setFiltroBairro('');
    carregarDados('');
  }

  async function handleAceitar(id) {
    setErro('');
    setSucesso('');
    try {
      await aceitarColetaPorId(id, token);
      setSucesso('Coleta aceita! Ela agora aparece nas suas coletas em andamento.');
      await carregarDados();
    } catch (err) {
      setErro(err.message);
    }
  }

  function handleChangePeso(coletaId, material, valor) {
    setPesosPorColeta((prev) => ({
      ...prev,
      [coletaId]: {
        ...(prev[coletaId] || {}),
        [material]: valor
      }
    }));
  }

  async function handleConcluir(coleta) {
    setErro('');
    setSucesso('');

    const pesosColeta = {};
    for (const mat of coleta.materiais) {
      const num = Number(pesosPorColeta[coleta.id]?.[mat]);
      if (!num || num <= 0) {
        setErro(`Informe um peso válido (em kg) para ${mat} antes de concluir.`);
        return;
      }
      pesosColeta[mat] = num;
    }

    try {
      await concluirColetaPorId(coleta.id, pesosColeta, token);
      setSucesso('Coleta concluída e registrada no seu histórico!');
      await carregarDados();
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
            <span className="role-pill">CATADOR</span>
            <span>{usuario?.nome}</span>
            <button type="button" className="btn btn-outline" onClick={handleLogout}>
              Sair
            </button>
          </div>
        </div>
      </nav>

      <main className="container">
        <div className="page-header">
          <h1>Painel do Catador</h1>
          <p>Encontre coletas disponíveis por bairro, registre o peso recolhido e acompanhe sua produção.</p>
        </div>

        {erro && <div className="alert alert-error" role="alert">{erro}</div>}
        {sucesso && <div className="alert alert-success">{sucesso}</div>}

        <div className="dashboard-grid">
          {/* Coletas Disponíveis */}
          <section className="card">
            <h2 className="card-title">
              <span>Coletas Disponíveis</span>
              <span className="role-pill">{disponiveis.length} disponíveis</span>
            </h2>

            <form className="filter-bar" onSubmit={handleFiltrar}>
              <input
                type="text"
                placeholder="Filtrar por bairro (ex.: Aldeota, Centro, Messejana...)"
                value={filtroBairro}
                onChange={(e) => setFiltroBairro(e.target.value)}
              />
              <button type="submit" className="btn btn-primary">Filtrar</button>
              {filtroBairro && (
                <button type="button" className="btn btn-outline" onClick={handleLimparFiltro}>
                  Limpar
                </button>
              )}
            </form>

            {carregando ? (
              <p className="coleta-meta">Carregando coletas...</p>
            ) : disponiveis.length === 0 ? (
              <div className="empty-state">
                Nenhuma coleta pendente encontrada para este filtro no momento.
              </div>
            ) : (
              <ul className="coleta-list">
                {disponiveis.map((coleta) => (
                  <li key={coleta.id} className="coleta-item">
                    <div className="coleta-item-header">
                      <span className="coleta-bairro">{coleta.bairro}</span>
                      <span className="status-badge status-PENDENTE">Disponível</span>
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

                    <div style={{ marginTop: '0.35rem' }}>
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => handleAceitar(coleta.id)}
                      >
                        Aceitar coleta
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Coletas Aceitas em Andamento */}
          <section className="card">
            <h2 className="card-title">
              <span>Coletas Aceitas em Andamento</span>
              <span className="role-pill">{aceitas.length} em andamento</span>
            </h2>

            {aceitas.length === 0 ? (
              <div className="empty-state">
                Você não possui coletas aceitas pendentes de conclusão.
              </div>
            ) : (
              <ul className="coleta-list">
                {aceitas.map((coleta) => (
                  <li key={coleta.id} className="coleta-item">
                    <div className="coleta-item-header">
                      <span className="coleta-bairro">{coleta.bairro}</span>
                      <span className="status-badge status-ACEITA">Aceita</span>
                    </div>

                    <p className="coleta-meta">{coleta.endereco}</p>

                    <div className="peso-inputs-grid">
                      {coleta.materiais.map((mat) => (
                        <div key={mat} className="form-group">
                          <label htmlFor={`peso-${coleta.id}-${mat}`}>{mat} (kg)</label>
                          <input
                            id={`peso-${coleta.id}-${mat}`}
                            type="number"
                            step="0.01"
                            min="0.01"
                            placeholder="Ex.: 2.5"
                            value={pesosPorColeta[coleta.id]?.[mat] || ''}
                            onChange={(e) => handleChangePeso(coleta.id, mat, e.target.value)}
                          />
                        </div>
                      ))}
                    </div>

                    <div>
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => handleConcluir(coleta)}
                      >
                        Registrar conclusão
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Histórico e Produtividade */}
          <section className="card">
            <h2 className="card-title">Histórico e Produtividade</h2>

            <div className="stats-grid">
              <div className="stat-box">
                <div className="stat-label">Total Geral Recolhido</div>
                <div className="stat-value">{totalGeralKg} kg</div>
              </div>
              <div className="stat-box">
                <div className="stat-label">Coletas Concluídas</div>
                <div className="stat-value">{historico.length}</div>
              </div>
              {Object.entries(totaisPorMaterial).map(([mat, kg]) => (
                <div key={mat} className="stat-box">
                  <div className="stat-label">{mat}</div>
                  <div className="stat-value">{kg} kg</div>
                </div>
              ))}
            </div>

            {historico.length === 0 ? (
              <div className="empty-state">
                Nenhuma coleta concluída até o momento.
              </div>
            ) : (
              <ul className="coleta-list">
                {historico.map((item) => (
                  <li key={item.id} className="coleta-item">
                    <div className="coleta-item-header">
                      <span className="coleta-bairro">
                        Coleta #{item.id} — {item.bairro}
                      </span>
                      <span className="status-badge status-CONCLUIDA">
                        {item.totalKg} kg recolhidos
                      </span>
                    </div>
                    <p className="coleta-meta">{item.endereco}</p>
                    <div className="tag-list">
                      {item.materiaisDetalhados.map((m) => (
                        <span key={m.material} className="material-tag">
                          {m.material}: {m.pesoKg} kg
                        </span>
                      ))}
                    </div>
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