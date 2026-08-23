const { getRewardTiers } = require('../utils/rewards.js')

// Endpoint público: expone la "escalera" completa de premios para que el
// frontend pueda mostrarla (por ejemplo, en una pantalla de "logros")
// sin necesidad de estar autenticado.
const listRewardTiers = async (_req, res) => {
  return res.status(200).json({
    success: true,
    data: getRewardTiers()
  })
}

module.exports = {
  listRewardTiers
}
