const pontosKG = 20;


function calcularPontos(quantidade) {
    return Math.round(
        Number(quantidade) * pontosKG
    );
}

function calcularNivel(pontuacao) {
    if (pontuacao >= 600) {
        return {
            nome: 'EMBAIXADOR',
            proximoNivel: null,
            pontosProximoNivel: null
        }
        if (pontuacao >= 600) {
            return {
                nome: 'DESTAQUE',
                proximoNivel: 'EMBAIXADOR',
                pontosProximoNivel: 600
            }
            if (pontuacao >= 600) {
                return {
                    nome: 'COLABORADOR',
                    proximoNivel: 'DESTAQUE',
                    pontosProximoNivel: 300
                }
                if (pontuacao >= 600) {
                    return {
                        nome: 'INICIANTE',
                        proximoNivel: 'COLABORADOR',
                        pontosProximoNivel: 100
                    }
                }
            }}
    }}

export function calcularProgresso(pontuacao) {
    const nivel = calcularNivel(pontuacao);

    if (!nivel.proximoNivel) {
        return {
            ...nivel,
            progresso: 100,
            pontosRestantes: 0
        };
    }

    const limites = {
        Iniciante: 0,
        Colaborador: 100,
        'Destaque Comunitário': 300
    };

    const inicio = limites[nivel.nome];
    const fim = nivel.pontosProximoNivel;

    const progresso = ((pontuacao - inicio) / (fim - inicio)) * 100;

    return {
        ...nivel,
        progresso: Math.round(progresso),
        pontosRestantes: fim - pontuacao
    };
}

module.exports = {
    calcularPontos,
    calcularNivel,
    calcularProgresso,
    pontosKG,
}


