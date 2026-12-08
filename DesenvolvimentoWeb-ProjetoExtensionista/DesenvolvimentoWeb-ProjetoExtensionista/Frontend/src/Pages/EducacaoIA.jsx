import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  buscarGuiaSeparacao,
  buscarPontosFortaleza,
  perguntarAssistenteIA
} from '../services/educacaoService';

export function EducacaoIA() {
  const { usuario, token, logout } = useAuth();
  const navigate = useNavigate();

  const [guia, setGuia] = useState([]);
  const [pontos, setPontos] = useState([]);
  const [filtroBairro, setFiltroBairro] = useState('');

  const [itemConsulta, setItemConsulta] = useState('');
  const [respostaIA, setRespostaIA] = useState(null);
  const [consultandoIA, setConsultandoIA] = useState(false);
  const [erroIA, setErroIA] = useState('');

  const [carregando, setCarregando] = useState(true);
  const [erroGeral, setErroGeral] = useState('');

  const rotaPainel = usuario?.perfil === 'CATADOR' ? '/catador' : '/morador';

  async function carregarConteudo(bairro = '') {
    setCarregando(true);
    try {
      const [resGuia, resPontos] = await Promise.all([
        buscarGuiaSeparacao(token),
        buscarPontosFortaleza(bairro, token)
      ]);
      setGuia(resGuia.guia || []);
      setPontos(resPontos.pontos || []);
    } catch (err) {
      setErroGeral(err.message);
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarConteudo('');
  }, []);

  function handleFiltrarPontos(e) {
    e.preventDefault();
    carregarConteudo(filtroBairro);
  }

  async function handlePerguntarIA(e) {
    e.preventDefault();
    setErroIA('');
    setRespostaIA(null);

    if (!itemConsulta.trim()) {
      setErroIA('Digite o nome de um item ou embalagem para consultar.');
      return;
    }

    setConsultandoIA(true);
    try {
      const data = await perguntarAssistenteIA(itemConsulta, token);
      setRespostaIA(data.resultado);
    } catch (err) {
      setErroIA(err.message);
    } finally {
      setConsultandoIA(false);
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
            <Link className="btn btn-outline" to={rotaPainel}>
                    ← Voltar ao Painel
            </Link>
            <span className="role-pill">{usuario?.perfil}</span>
            <button type="button" className="btn btn-outline" onClick={handleLogout}>
              Sair
            </button>
          </div>
        </div>
      </nav>

      <main className="container">
        <div className="page-header">
          <h1>Educação Ambiental, Ecopontos & Assistente IA</h1>
          <p>
            Tire dúvidas sobre descarte com Inteligência Artificial, aprenda a separar cada material e encontre cooperativas em Fortaleza.
          </p>
        </div>

        {erroGeral && <div className="alert alert-error">{erroGeral}</div>}

        {/* RF17 — Assistente Inteligente de Descarte (Gemini via Backend) */}
        <section className="card ia-card" style={{ marginBottom: '1.75rem' }}>
          <h2 className="card-title">
            <span>🤖 Assistente IA — "Posso Reciclar Isso?"</span>
            <span className="role-pill">Gemini AI</span>
          </h2>
          <p className="coleta-meta" style={{ marginBottom: '1rem' }}>
            Ficou na dúvida se um objeto ou embalagem vai para a coleta seletiva? Digite abaixo e a IA orienta como preparar ou descartar em Fortaleza.
          </p>

          <form className="filter-bar" onSubmit={handlePerguntarIA}>
            <input
              type="text"
              placeholder="Ex.: Caixa de pizza engordurada, espelho quebrado, pilha AA, pote de iogurte..."
              value={itemConsulta}
              onChange={(e) => setItemConsulta(e.target.value)}
            />
            <button type="submit" className="btn btn-primary" disabled={consultandoIA}>
              {consultandoIA ? 'Analisando...' : 'Consultar IA'}
            </button>
          </form>

          <div className="tag-list" style={{ marginBottom: '0.75rem' }}>
            {['Caixa de pizza suja', 'Espelho quebrado', 'Garrafa PET com óleo', 'Carregador de celular'].map(
              (sugestao) => (
                <button
                  key={sugestao}
                  type="button"
                  className="material-chip"
                  onClick={() => setItemConsulta(sugestao)}
                >
                  {sugestao}
                </button>
              )
            )}
          </div>

          {erroIA && <div className="alert alert-error">{erroIA}</div>}

          {respostaIA && (
            <div className="ia-result-box">
              <div className="coleta-item-header">
                <strong>Item: {respostaIA.itemAnalisado}</strong>
                <span
                  className={`status-badge ${
                    respostaIA.reciclavel ? 'status-CONCLUIDA' : 'status-CANCELADA'
                  }`}
                >
                  {respostaIA.reciclavel
                    ? `Reciclável (${respostaIA.categoriaSistema})`
                    : 'Não reciclável / Descarte Especial'}
                </span>
              </div>
              <p style={{ marginTop: '0.5rem' }}>
                <strong>Veredito:</strong> {respostaIA.veredito}
              </p>
              <p className="coleta-meta" style={{ marginTop: '0.35rem' }}>
                <strong>Como preparar:</strong> {respostaIA.comoPreparar}
              </p>
              <p className="coleta-meta" style={{ marginTop: '0.35rem' }}>
                <strong>Em Fortaleza:</strong> {respostaIA.dicaFortaleza}
              </p>
            </div>
          )}
        </section>

        {/* RF15 — Guia de Separação de Materiais */}
        <section style={{ marginBottom: '1.75rem' }}>
          <h2 className="card-title" style={{ marginBottom: '1rem' }}>
            Guia de Separação de Materiais Recicláveis
          </h2>

          {carregando ? (
            <p className="coleta-meta">Carregando guia...</p>
          ) : (
            <div className="guide-grid">
              {guia.map((cat) => (
                <article
                  key={cat.categoria}
                  className="card guide-card"
                  style={{ borderTop: `4px solid ${cat.cor}` }}
                >
                  <div className="guide-header">
                    <span className="guide-icon">{cat.icone}</span>
                    <h3>{cat.titulo}</h3>
                  </div>
                  <p className="coleta-meta">{cat.descricao}</p>
                  <div className="guide-tip">
                    <strong>✅ Como preparar:</strong> {cat.comoPreparar}
                  </div>
                  <div className="guide-avoid">
                    <strong>⚠️ Evite misturar:</strong> {cat.naoPode}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* RF16 — Pontos de Coleta e Cooperativas Parceiras em Fortaleza */}
        <section className="card">
          <h2 className="card-title">
            <span>Pontos de Coleta e Cooperativas em Fortaleza</span>
            <span className="role-pill">{pontos.length} locais</span>
          </h2>

          <form className="filter-bar" onSubmit={handleFiltrarPontos}>
            <input
              type="text"
              placeholder="Buscar por bairro ou nome (ex.: Pirambu, Benfica, Messejana, Varjota...)"
              value={filtroBairro}
              onChange={(e) => setFiltroBairro(e.target.value)}
            />
            <button type="submit" className="btn btn-primary">Buscar</button>
            {filtroBairro && (
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  setFiltroBairro('');
                  carregarConteudo('');
                }}
              >
                Todos
              </button>
            )}
          </form>

          {pontos.length === 0 ? (
            <div className="empty-state">
              Nenhum ponto de coleta encontrado para esse bairro.
            </div>
          ) : (
            <div className="points-grid">
              {pontos.map((ponto) => (
                <div key={ponto.id} className="coleta-item">
                  <div className="coleta-item-header">
                    <span className="coleta-bairro">{ponto.nome}</span>
                    <span className="role-pill">{ponto.tipo}</span>
                  </div>
                  <p className="coleta-meta">
                    📍 <strong>{ponto.bairro}:</strong> {ponto.endereco}
                  </p>
                  <p className="coleta-meta">🕒 {ponto.horario}</p>
                  <p className="coleta-meta">{ponto.observacao}</p>
                  <div className="tag-list">
                    {ponto.materiaisAceitos.map((mat) => (
                      <span key={mat} className="material-tag">{mat}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </>
  );
}