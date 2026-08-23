const { Contribution, RecyclePoint } = require('../models')

const createContribution = async (req, res) => {
    try {
        const { puntoLimpioId, tipoMaterial, pesoKilos } = req.body
        const userId = req.user.id

        if (!puntoLimpioId || !tipoMaterial || pesoKilos === undefined || pesoKilos === null) {
            return res.status(400).json({
                error: "Debes indicar puntoLimpioId, tipoMaterial y pesoKilos."
            })
        }

        const pesoNumerico = Number(pesoKilos)
        if (!Number.isFinite(pesoNumerico) || pesoNumerico <= 0) {
            return res.status(400).json({
                error: "pesoKilos debe ser un número mayor a 0."
            })
        }

        const puntoExiste = await RecyclePoint.findByPk(puntoLimpioId)
        if (!puntoExiste) {
            throw new Error("El punto limpio no existe.")
        }

        const nuevoAporte = await Contribution.create({
            tipoMaterial: String(tipoMaterial).trim(),
            pesoKilos: pesoNumerico,
            puntoLimpioId,
            userId
        })

        return res.status(201).json({
            success: true,
            message: "Aporte registrado con éxito",
            data: {
                id: nuevoAporte.id,
                tipoMaterial: nuevoAporte.tipoMaterial,
                pesoKilos: nuevoAporte.pesoKilos,
                fechaRegistro: nuevoAporte.fechaRegistro
            }
        })

    } catch (error) {
        return res.status(400).json({
            error: error.message
        })
    }
}

module.exports = {
    createContribution
}
