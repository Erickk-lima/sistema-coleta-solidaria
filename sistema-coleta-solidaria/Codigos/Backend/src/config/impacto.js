// Fatores estimados de economia de CO2 (kg de CO2e evitados por kg reciclado)
export const FATORES_CO2_POR_MATERIAL = {
  PLASTICO: 1.5,
  PAPEL: 0.9,
  VIDRO: 0.3,
  METAL: 4.5,
  ELETRONICO: 2.8
};

// Regra de gamificação (RF13):
// 50 pontos fixos por coleta concluída + 10 pontos por kg reciclado
export const PONTOS_BASE_COLETA = 50;
export const PONTOS_POR_KG = 10;

export function calcularImpactoColeta(materiaisDetalhados) {
  let pesoTotalKg = 0;
  let co2EvitadoKg = 0;
  const porMaterial = {};

  for (const item of materiaisDetalhados) {
    const peso = Number(item.pesoKg || 0);
    const fator = FATORES_CO2_POR_MATERIAL[item.material] ?? 1.0;
    const co2Item = peso * fator;

    pesoTotalKg += peso;
    co2EvitadoKg += co2Item;

    if (!porMaterial[item.material]) {
      porMaterial[item.material] = { pesoKg: 0, co2EvitadoKg: 0 };
    }
    porMaterial[item.material].pesoKg = Number(
      (porMaterial[item.material].pesoKg + peso).toFixed(2)
    );
    porMaterial[item.material].co2EvitadoKg = Number(
      (porMaterial[item.material].co2EvitadoKg + co2Item).toFixed(2)
    );
  }

  return {
    pesoTotalKg: Number(pesoTotalKg.toFixed(2)),
    co2EvitadoKg: Number(co2EvitadoKg.toFixed(2)),
    porMaterial
  };
}

export function calcularPontosColeta(pesoTotalKg) {
  return Math.round(PONTOS_BASE_COLETA + Number(pesoTotalKg || 0) * PONTOS_POR_KG);
}