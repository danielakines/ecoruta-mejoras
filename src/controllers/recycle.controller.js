const { Op } = require('sequelize')
const { RecyclePoint } = require('../models')

const getRecyclePoints = async (req, res) => {
  try {
    const { comuna } = req.query

    const where = comuna
      ? { comuna: { [Op.iLike]: `%${String(comuna).trim()}%` } }
      : undefined

    const puntos = await RecyclePoint.findAll({
      where,
      order: [['comuna', 'ASC'], ['nombre', 'ASC']]
    })

    return res.status(200).json({
      success: true,
      data: puntos
    })
  } catch (error) {
    return res.status(500).json({
      error: error.message
    })
  }
}

const createRecyclePoint = async (req, res) => {
  try {
    const { nombre, comuna, direccion, materialesAceptados } = req.body

    if (!nombre || !comuna || !direccion || !materialesAceptados) {
      return res.status(400).json({
        error: "Debes indicar nombre, comuna, direccion y materialesAceptados."
      })
    }

    const nuevoPunto = await RecyclePoint.create({
      nombre: String(nombre).trim(),
      comuna: String(comuna).trim(),
      direccion: String(direccion).trim(),
      materialesAceptados: String(materialesAceptados).trim()
    })

    return res.status(201).json({
      success: true,
      data: nuevoPunto
    })
  } catch (error) {
    return res.status(400).json({
      error: error.message
    })
  }
}

module.exports = {
  getRecyclePoints,
  createRecyclePoint
}
