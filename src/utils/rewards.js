// Sistema de premios por kilos reciclados.
// Se calcula "al vuelo" a partir del total de kilos de cada usuario, así que
// no requiere una tabla nueva ni migraciones: cualquier cambio en los umbrales
// se refleja de inmediato para todos los usuarios.

const REWARD_TIERS = [
  { nivel: 0, nombre: 'Semilla Verde', icono: '🌱', kilosMinimos: 0 },
  { nivel: 1, nombre: 'Reciclador Bronce', icono: '🥉', kilosMinimos: 5 },
  { nivel: 2, nombre: 'Reciclador Plata', icono: '🥈', kilosMinimos: 20 },
  { nivel: 3, nombre: 'Reciclador Oro', icono: '🥇', kilosMinimos: 50 },
  { nivel: 4, nombre: 'Reciclador Platino', icono: '💎', kilosMinimos: 100 },
  { nivel: 5, nombre: 'Guardián EcoRuta', icono: '🏆', kilosMinimos: 250 },
  { nivel: 6, nombre: 'Héroe Verde', icono: '🌍', kilosMinimos: 500 }
]

// Devuelve la lista completa de niveles (para mostrarla como "escalera" en el frontend).
function getRewardTiers() {
  return REWARD_TIERS
}

// Dado un total de kilos, calcula el nivel actual, el siguiente nivel y el
// progreso (0-100) hacia ese siguiente nivel.
function getRewardProgress(totalKilos) {
  const kilos = Number.isFinite(totalKilos) ? totalKilos : 0

  let nivelActual = REWARD_TIERS[0]
  let siguienteNivel = null

  for (let i = 0; i < REWARD_TIERS.length; i++) {
    if (kilos >= REWARD_TIERS[i].kilosMinimos) {
      nivelActual = REWARD_TIERS[i]
      siguienteNivel = REWARD_TIERS[i + 1] || null
    }
  }

  let progresoPorcentaje = 100
  let kilosParaSiguienteNivel = 0

  if (siguienteNivel) {
    const rango = siguienteNivel.kilosMinimos - nivelActual.kilosMinimos
    const avance = kilos - nivelActual.kilosMinimos
    progresoPorcentaje = rango > 0 ? Math.min(100, Math.round((avance / rango) * 100)) : 100
    kilosParaSiguienteNivel = Math.max(0, Number((siguienteNivel.kilosMinimos - kilos).toFixed(2)))
  }

  return {
    nivelActual,
    siguienteNivel,
    progresoPorcentaje,
    kilosParaSiguienteNivel
  }
}

module.exports = {
  REWARD_TIERS,
  getRewardTiers,
  getRewardProgress
}
