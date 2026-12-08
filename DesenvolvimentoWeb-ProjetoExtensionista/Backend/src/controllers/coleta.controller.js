import prisma from '../config/prisma.js';

const MATERIAIS_VALIDOS = ['PLASTICO', 'PAPEL', 'VIDRO', 'METAL', 'ELETRONICO'];

function formatarColeta(coleta) {
  return {
    id: coleta.id,
    moradorId: coleta.moradorId,
    catadorId: coleta.catadorId ?? null,
    endereco: coleta.endereco,
    bairro: coleta.bairro,
    dataPreferida: coleta.dataPreferida,
    horarioPreferido: coleta.horarioPreferido,
    status: coleta.status,
    materiais: coleta.materiais.map((item) => item.material),
    criadoEm: coleta.criadoEm,
    atualizadoEm: coleta.atualizadoEm,
    concluidaEm: coleta.concluidaEm ?? null
  };
}

// RF05 — Criar nova coleta (MORADOR)
export async function criarColeta(req, res) {
  try {
    const { endereco, bairro, dataPreferida, horarioPreferido, materiais } = req.body;

    if (
      !endereco ||
      !bairro ||
      !dataPreferida ||
      !horarioPreferido ||
      !Array.isArray(materiais) ||
      materiais.length === 0
    ) {
      return res.status(400).json({
        mensagem:
          'Endereço, bairro, data preferida, horário preferido e ao menos um tipo de material são obrigatórios.'
      });
    }

    const materiaisNormalizados = [
      ...new Set(materiais.map((m) => String(m).trim().toUpperCase()))
    ];

    if (materiaisNormalizados.some((m) => !MATERIAIS_VALIDOS.includes(m))) {
      return res.status(400).json({
        mensagem:
          'Tipo de material inválido. Use PLASTICO, PAPEL, VIDRO, METAL ou ELETRONICO.'
      });
    }

    const dataObj = new Date(`${dataPreferida}T00:00:00`);
    if (Number.isNaN(dataObj.getTime())) {
      return res.status(400).json({ mensagem: 'Data preferida inválida.' });
    }

    const novaColeta = await prisma.coleta.create({
      data: {
        moradorId: req.usuario.id,
        endereco: String(endereco).trim(),
        bairro: String(bairro).trim(),
        dataPreferida: dataObj,
        horarioPreferido: String(horarioPreferido).trim(),
        status: 'PENDENTE',
        materiais: {
          create: materiaisNormalizados.map((material) => ({ material }))
        }
      },
      include: { materiais: true }
    });

    return res.status(201).json({
      mensagem: 'Coleta agendada com sucesso.',
      coleta: formatarColeta(novaColeta)
    });
  } catch (error) {
    console.error('Erro ao criar coleta:', error);
    return res.status(500).json({ mensagem: 'Erro interno ao agendar coleta.' });
  }
}

// RF06 — Listar coletas do morador autenticado
export async function listarMinhasColetas(req, res) {
  try {
    const coletas = await prisma.coleta.findMany({
      where: { moradorId: req.usuario.id },
      include: { materiais: true },
      orderBy: { criadoEm: 'desc' }
    });

    return res.status(200).json({
      coletas: coletas.map(formatarColeta)
    });
  } catch (error) {
    console.error('Erro ao listar coletas do morador:', error);
    return res.status(500).json({ mensagem: 'Erro interno ao buscar coletas.' });
  }
}

// RF07 — Cancelar coleta PENDENTE do morador autenticado
export async function cancelarColeta(req, res) {
  try {
    const coletaId = Number(req.params.id);

    if (!Number.isInteger(coletaId) || coletaId <= 0) {
      return res.status(400).json({ mensagem: 'ID de coleta inválido.' });
    }

    const coleta = await prisma.coleta.findUnique({
      where: { id: coletaId },
      include: { materiais: true }
    });

    if (!coleta) {
      return res.status(404).json({ mensagem: 'Coleta não encontrada.' });
    }

    if (coleta.moradorId !== req.usuario.id) {
      return res.status(403).json({
        mensagem: 'Você não tem permissão para cancelar esta coleta.'
      });
    }

    if (coleta.status !== 'PENDENTE') {
      return res.status(409).json({
        mensagem: `Apenas coletas PENDENTE podem ser canceladas (status atual: ${coleta.status}).`
      });
    }

    const atualizada = await prisma.coleta.update({
      where: { id: coletaId },
      data: { status: 'CANCELADA' },
      include: { materiais: true }
    });

    return res.status(200).json({
      mensagem: 'Coleta cancelada com sucesso.',
      coleta: formatarColeta(atualizada)
    });
  } catch (error) {
    console.error('Erro ao cancelar coleta:', error);
    return res.status(500).json({ mensagem: 'Erro interno ao cancelar coleta.' });
  }
}

// RF08 — Listar coletas PENDENTES disponíveis (com filtro opcional por bairro)
export async function listarColetasDisponiveis(req, res) {
  try {
    const bairroFiltro = req.query.bairro ? String(req.query.bairro).trim() : '';

    const where = {
      status: 'PENDENTE',
      catadorId: null
    };

    if (bairroFiltro) {
      where.bairro = { contains: bairroFiltro };
    }

    const coletas = await prisma.coleta.findMany({
      where,
      include: {
        morador: { select: { id: true, nome: true } },
        materiais: true
      },
      orderBy: { criadoEm: 'asc' }
    });

    return res.status(200).json({
      coletas: coletas.map((c) => ({
        ...formatarColeta(c),
        moradorNome: c.morador?.nome || null
      }))
    });
  } catch (error) {
    console.error('Erro ao listar coletas disponíveis:', error);
    return res.status(500).json({
      mensagem: 'Erro interno ao buscar coletas disponíveis.'
    });
  }
}

// Coletas ACEITAS pelo catador autenticado
export async function listarColetasAceitasCatador(req, res) {
  try {
    const coletas = await prisma.coleta.findMany({
      where: {
        catadorId: req.usuario.id,
        status: 'ACEITA'
      },
      include: {
        morador: { select: { id: true, nome: true } },
        materiais: true
      },
      orderBy: { atualizadoEm: 'desc' }
    });

    return res.status(200).json({
      coletas: coletas.map((c) => ({
        ...formatarColeta(c),
        moradorNome: c.morador?.nome || null
      }))
    });
  } catch (error) {
    console.error('Erro ao listar coletas aceitas:', error);
    return res.status(500).json({
      mensagem: 'Erro interno ao buscar coletas aceitas.'
    });
  }
}

// RF09 — Aceitar coleta disponível (PENDENTE)
export async function aceitarColeta(req, res) {
  try {
    const coletaId = Number(req.params.id);

    if (!Number.isInteger(coletaId) || coletaId <= 0) {
      return res.status(400).json({ mensagem: 'ID de coleta inválido.' });
    }

    const coleta = await prisma.coleta.findUnique({
      where: { id: coletaId },
      include: { materiais: true }
    });

    if (!coleta) {
      return res.status(404).json({ mensagem: 'Coleta não encontrada.' });
    }

    if (coleta.status !== 'PENDENTE' || coleta.catadorId !== null) {
      return res.status(409).json({
        mensagem: 'Esta coleta não está mais disponível para aceite.'
      });
    }

    const atualizada = await prisma.coleta.update({
      where: { id: coletaId },
      data: {
        status: 'ACEITA',
        catadorId: req.usuario.id
      },
      include: { materiais: true }
    });

    return res.status(200).json({
      mensagem: 'Coleta aceita com sucesso.',
      coleta: formatarColeta(atualizada)
    });
  } catch (error) {
    console.error('Erro ao aceitar coleta:', error);
    return res.status(500).json({ mensagem: 'Erro interno ao aceitar coleta.' });
  }
}

// RF10 — Marcar coleta ACEITA como CONCLUIDA informando peso (kg) por material
export async function concluirColeta(req, res) {
  try {
    const coletaId = Number(req.params.id);
    const { pesos } = req.body;

    if (!Number.isInteger(coletaId) || coletaId <= 0) {
      return res.status(400).json({ mensagem: 'ID de coleta inválido.' });
    }

    const coleta = await prisma.coleta.findUnique({
      where: { id: coletaId },
      include: { materiais: true }
    });

    if (!coleta) {
      return res.status(404).json({ mensagem: 'Coleta não encontrada.' });
    }
    if (coleta.catadorId !== req.usuario.id) {
      return res.status(403).json({
        mensagem: 'Apenas o catador que aceitou a coleta pode concluí-la.'
      });
    }
    if (coleta.status !== 'ACEITA') {
      return res.status(409).json({
        mensagem: `Apenas coletas ACEITAS podem ser concluídas (status atual: ${coleta.status}).`
      });
    }

    const mapaPesos = new Map();
    if (Array.isArray(pesos)) {
      for (const item of pesos) {
        if (item?.material) {
          mapaPesos.set(String(item.material).toUpperCase(), Number(item.pesoKg));
        }
      }
    } else if (pesos && typeof pesos === 'object') {
      for (const [chave, valor] of Object.entries(pesos)) {
        mapaPesos.set(String(chave).toUpperCase(), Number(valor));
      }
    }

    for (const item of coleta.materiais) {
      const peso = mapaPesos.get(item.material);
      if (typeof peso !== 'number' || Number.isNaN(peso) || peso <= 0) {
        return res.status(400).json({
          mensagem: `Informe um peso válido (maior que 0 kg) para o material ${item.material}.`
        });
      }
    }

    const totalKG = coleta.materiais.reduce(
        (acc,item) => acc + mapaPesos.get(item.material),
        0
    );

    const pontosGerados = Math.round(totalKG * 20);

    await prisma.$transaction(async (tx) => {
      for (const item of coleta.materiais) {
        await tx.coletaMaterial.update({
          where: { id: item.id },
          data: {pesoKG: mapaPesos.get(item.material)}
        });
      }
      const atualizacao = await tx.coleta.updateMany({
        where: {
          id: coletaId,
          status: 'ACEITA',
        },
        data: {
          status: 'CONCLUIDA',
          concluidaEm: new Date()
        }
      });
      if (atualizacao.count !== 1) {
        throw new Error('COLETA_JA_CONCLUIDA');
      }

      await tx.usuario.update({
        where: { id: coleta.catadorId},
        data: {
          pontuacao: { increment: pontosGerados},
          contribuicao: {increment: totalKG}
        }
      });
    });

    const concluida = await prisma.coleta.findUnique({
      where: { id: coletaId },
      include: { materiais: true }
    });


    return res.status(200).json({
      mensagem: 'Coleta concluída com sucesso.',
      totalKg: Number(totalKg.toFixed(2)),
      coleta: {
        ...formatarColeta(concluida),
        materiaisDetalhados: concluida.materiais.map((m) => ({
          material: m.material,
          pesoKg: m.pesoKg
        }))
      }
    });
  } catch (error) {
    console.error('Erro ao concluir coleta:', error);
    return res.status(500).json({ mensagem: 'Erro interno ao concluir coleta.' });
  }
}

// RF11 — Histórico de coletas concluídas pelo catador + total de material recolhido
export async function historicoCatador(req, res) {
  try {
    const coletas = await prisma.coleta.findMany({
      where: {
        catadorId: req.usuario.id,
        status: 'CONCLUIDA'
      },
      include: {
        morador: { select: { id: true, nome: true } },
        materiais: true
      },
      orderBy: { concluidaEm: 'desc' }
    });

    let totalGeralKg = 0;
    const totaisPorMaterial = {};

    const historicoFormatado = coletas.map((coleta) => {
      const totalColetaKg = coleta.materiais.reduce((soma, item) => {
        const peso = Number(item.pesoKg || 0);
        totaisPorMaterial[item.material] = Number(
          ((totaisPorMaterial[item.material] || 0) + peso).toFixed(2)
        );
        return soma + peso;
      }, 0);

      totalGeralKg += totalColetaKg;

      return {
        ...formatarColeta(coleta),
        moradorNome: coleta.morador?.nome || null,
        totalKg: Number(totalColetaKg.toFixed(2)),
        materiaisDetalhados: coleta.materiais.map((m) => ({
          material: m.material,
          pesoKg: m.pesoKg ?? 0
        }))
      };
    });

    return res.status(200).json({
      totalColetasConcluidas: historicoFormatado.length,
      totalGeralKg: Number(totalGeralKg.toFixed(2)),
      totaisPorMaterial,
      historico: historicoFormatado
    });
  } catch (error) {
    console.error('Erro ao buscar histórico do catador:', error);
    return res.status(500).json({
      mensagem: 'Erro interno ao buscar histórico de coletas.'
    });
  }
}