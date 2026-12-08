const pontosKG = 20;


function calcularPontos(quantidade) {
    return Math.round(
        Number(quantidade) * pontosKG
    );
}

module.exports = {
    calcularPontos,
    pontosKG,
}