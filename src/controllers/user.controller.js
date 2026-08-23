const { Contribution } = require('../models')
const { getRewardProgress } = require('../utils/rewards.js')

const getMyContributions = async (req, res) => {
  try {
    // Extraemos el ID del usuario desde el token.
    // Nota: Revisa tu authMiddleware. Puede que lo hayas guardado como req.userId, req.user.id o req.usuario.id
    const userId = req.userId || req.user?.id || req.usuario?.id

    // Paginación opcional (?limit=&offset=); si no se envían, se comporta
    // igual que antes y devuelve el historial completo.
    const limit = req.query.limit ? Math.max(1, parseInt(req.query.limit, 10)) : undefined
    const offset = req.query.offset ? Math.max(0, parseInt(req.query.offset, 10)) : undefined

    // Los totales (kilos, aportes, nivel de premio) se calculan siempre sobre
    // el historial completo del usuario, no solo la página pedida.
    const todosLosAportes = await Contribution.findAll({
      where: { userId: userId },
      order: [['createdAt', 'DESC']]
    })

    const totalAportes = todosLosAportes.length
    const totalKilos = todosLosAportes.reduce((suma, aporte) => suma + parseFloat(aporte.pesoKilos), 0)

    const aportesPaginados = limit
      ? todosLosAportes.slice(offset || 0, (offset || 0) + limit)
      : todosLosAportes

    // Formateamos para que coincida con lo que tu app.js espera leer
    const aportesFormateados = aportesPaginados.map(aporte => ({
      tipoMaterial: aporte.tipoMaterial,
      pesoKilos: aporte.pesoKilos,
      fechaRegistro: aporte.createdAt // El frontend espera esta propiedad
    }))

    const reward = getRewardProgress(totalKilos)

    // Enviamos la respuesta
    return res.status(200).json({
      success: true,
      data: {
        totalKilos,
        totalAportes,
        aportes: aportesFormateados,
        premio: {
          nivelActual: reward.nivelActual,
          siguienteNivel: reward.siguienteNivel,
          progresoPorcentaje: reward.progresoPorcentaje,
          kilosParaSiguienteNivel: reward.kilosParaSiguienteNivel
        }
      }
    });

  } catch (error) {
    return res.status(500).json({
      error: error.message
    })
  }
}

module.exports = {
  getMyContributions
}
