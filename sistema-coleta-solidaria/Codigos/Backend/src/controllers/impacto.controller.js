import prisma from '../config/prisma.js';
import {
  FATORES_CO2_POR_MATERIAL,
  PONTOS_BASE_COLETA,
  PONTOS_POR_KG,
  calcularImpactoColeta
} from '../config/impacto.js';

// RF12 e RF13 — Impacto ambiental estimado e pontuação do morador autenticado
export async function obterMeuImpacto(req, res) {
  try {
    const morador = await prisma.usuario.findUnique({
      where: { id: req.usuario.id },
      select: { id: true, nome: true, pontos: true }
    });

    const coletasConcluidas = await prisma.coleta.findMany({
      where: {
        moradorId: req.usuario.id,
        status: 'CONCLUIDA'
      },
      include: {
        materiais: true
      }
    });

    const todosMateriais = coletasConcluidas.flatMap((c) => c.materiais);
    const impacto = calcularImpactoColeta(todosMateriais);

    return res.status(200).json({
      morador: {
        id: morador.id,
        nome: morador.nome,
        pontos: morador.pontos
      },
      coletasConcluidas: coletasConcluidas.length,
      pesoTotalRecicladoKg: impacto.pesoTotalKg,
      co2EvitadoKg: impacto.co2EvitadoKg,
      detalhamentoPorMaterial: impacto.porMaterial,
      regras: {
        fatoresCo2PorKg: FATORES_CO2_POR_MATERIAL,
        pontosBasePorColeta: PONTOS_BASE_COLETA,
        pontosPorKg: PONTOS_POR_KG
      }
    });
  } catch (error) {
    console.error('Erro ao calcular impacto do morador:', error);
    return res.status(500).json({
      mensagem: 'Erro interno ao calcular impacto ambiental.'
    });
  }
}

// RF14 — Ranking dos moradores com mais pontos
export async function obterRankingMoradores(req, res) {
  try {
    const moradores = await prisma.usuario.findMany({
      where: { perfil: 'MORADOR' },
      select: {
        id: true,
        nome: true,
        pontos: true,
        coletasMorador: {
          where: { status: 'CONCLUIDA' },
          include: { materiais: true }
        }
      },
      orderBy: [{ pontos: 'desc' }, { nome: 'asc' }],
      take: 20
    });

    const ranking = moradores.map((m, index) => {
      const materiais = m.coletasMorador.flatMap((c) => c.materiais);
      const impacto = calcularImpactoColeta(materiais);

      return {
        posicao: index + 1,
        id: m.id,
        nome: m.nome,
        pontos: m.pontos,
        coletasConcluidas: m.coletasMorador.length,
        pesoTotalKg: impacto.pesoTotalKg,
        co2EvitadoKg: impacto.co2EvitadoKg
      };
    });

    return res.status(200).json({ ranking });
  } catch (error) {
    console.error('Erro ao buscar ranking de moradores:', error);
    return res.status(500).json({
      mensagem: 'Erro interno ao carregar ranking.'
    });
  }
}