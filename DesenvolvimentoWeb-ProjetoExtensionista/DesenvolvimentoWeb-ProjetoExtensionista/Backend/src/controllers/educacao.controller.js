import { GoogleGenAI } from '@google/genai';
import { GUIA_SEPARACAO, PONTOS_FORTALEZA } from '../config/educacaoData.js';

// RF15 — Retorna guia de separação por categoria
export function obterGuiaSeparacao(req, res) {
  return res.status(200).json({
    guia: GUIA_SEPARACAO
  });
}

// RF16 — Retorna pontos de coleta e cooperativas parceiras em Fortaleza (com filtro opcional)
export function obterPontosFortaleza(req, res) {
  const bairroFiltro = req.query.bairro
    ? String(req.query.bairro).trim().toLowerCase()
    : '';

  const pontosFiltrados = bairroFiltro
    ? PONTOS_FORTALEZA.filter(
        (p) =>
          p.bairro.toLowerCase().includes(bairroFiltro) ||
          p.nome.toLowerCase().includes(bairroFiltro)
      )
    : PONTOS_FORTALEZA;

  return res.status(200).json({
    pontos: pontosFiltrados
  });
}

// RF17 — Assistente IA ("Posso Reciclar Isso?") via Google Gemini no Backend
export async function consultarAssistenteDescarte(req, res) {
  try {
    const { item } = req.body;

    if (!item || String(item).trim().length < 2) {
      return res.status(400).json({
        mensagem: 'Informe o nome ou descrição do item que deseja descartar.'
      });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(503).json({
        mensagem:
          'Serviço de IA indisponível no momento: configure GEMINI_API_KEY no arquivo .env do servidor.'
      });
    }

    const ai = new GoogleGenAI({ apiKey });
    const modelo = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

    const prompt = `
Você é o assistente ambiental do sistema "Coleta Solidária", usado por moradores e catadores em Fortaleza - CE.
Analise o seguinte item informado pelo usuário: "${String(item).trim()}"

Responda EXCLUSIVAMENTE em JSON válido (sem markdown, sem crases, sem texto extra) seguindo exatamente esta estrutura:
{
  "itemAnalisado": "nome claro do item",
  "reciclavel": true ou false,
  "categoriaSistema": "PLASTICO" | "PAPEL" | "VIDRO" | "METAL" | "ELETRONICO" | "NAO_RECICLAVEL_OU_ESPECIAL",
  "veredito": "frase curta dizendo se pode ser agendado na Coleta Solidária ou não",
  "comoPreparar": "instrução prática de higienização, embalagem ou cuidado para segurança do catador",
  "dicaFortaleza": "orientação breve sobre descarte adequado em Fortaleza (ex.: agendar coleta no app, levar a Ecoponto ou descarte especial)"
}
`;

    const response = await ai.models.generateContent({
      model: modelo,
      contents: prompt
    });

    const textoBruto = (response.text || '').trim();
    const jsonLimpo = textoBruto
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/```$/i, '')
      .trim();

    const resultado = JSON.parse(jsonLimpo);

    return res.status(200).json({
      resultado
    });
  } catch (error) {
    console.error('Erro ao consultar Gemini:', error);
    return res.status(500).json({
      mensagem: 'Não foi possível analisar o item com a IA no momento. Tente novamente.'
    });
  }
}