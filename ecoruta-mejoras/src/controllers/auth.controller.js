const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const { User } = require('../models')

const register = async (req, res) => {
  try {
    const { rut, nombreCompleto, password } = req.body
    const nuevoUsuario = await User.create({ rut, nombreCompleto, password })

    return res.status(201).json({
      success: true,
      data: {
        id: nuevoUsuario.id,
        rut: nuevoUsuario.rut,
        nombreCompleto: nuevoUsuario.nombreCompleto
      }
    });
  } catch (error) {
    return res.status(400).json({
      error: error.message
    })
  }
};

const login = async (req, res) => {
  try {
    const { rut, password } = req.body

    const user = await User.findOne({ where: { rut } })
    if (!user) throw new Error("Credenciales inválidas")

    const isValidPassword = await bcrypt.compare(password, user.password)
    if (!isValidPassword) throw new Error("Credenciales inválidas")

    const token = jwt.sign(
      { id: user.id, rut: user.rut },
      process.env.JWT_SECRET || 'eco_secret',
      { expiresIn: '2h' }
    );

    // Enviamos también los datos básicos del usuario junto al token:
    // el frontend (js/app.js) los usa para el saludo personalizado
    // "Hola, {nombre}" en el panel principal.
    return res.status(200).json({
      success: true,
      token,
      usuario: {
        id: user.id,
        rut: user.rut,
        nombreCompleto: user.nombreCompleto
      }
    })
  } catch (error) {
    return res.status(401).json({
      error: error.message
    })
  }
}

module.exports = {
  register,
  login
}
