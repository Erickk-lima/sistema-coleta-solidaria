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

module.exports = {
    calcularPontos,
    calcularNivel,
    pontosKG,
}


