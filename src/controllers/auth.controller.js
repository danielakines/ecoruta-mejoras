const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const { User } = require('../models')
const { esRutValido, formatearRut } = require('../utils/rut.js')

const register = async (req, res) => {
  try {
    const { rut, nombreCompleto, password } = req.body

    if (!rut || !nombreCompleto || !password) {
      return res.status(400).json({
        error: "Debes indicar rut, nombreCompleto y password."
      })
    }

    if (!esRutValido(rut)) {
      return res.status(400).json({
        error: "El RUT ingresado no es válido. Revisa el formato y el dígito verificador."
      })
    }

    if (String(password).length < 4) {
      return res.status(400).json({
        error: "La contraseña debe tener al menos 4 caracteres."
      })
    }

    const nuevoUsuario = await User.create({
      rut: formatearRut(rut),
      nombreCompleto: String(nombreCompleto).trim(),
      password
    })

    return res.status(201).json({
      success: true,
      data: {
        id: nuevoUsuario.id,
        rut: nuevoUsuario.rut,
        nombreCompleto: nuevoUsuario.nombreCompleto
      }
    });
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({
        error: "Ya existe una cuenta registrada con ese RUT."
      })
    }

    return res.status(400).json({
      error: error.message
    })
  }
};

const login = async (req, res) => {
  try {
    const { rut, password } = req.body

    if (!rut || !password) {
      return res.status(400).json({
        error: "Debes indicar rut y password."
      })
    }

    const user = await User.findOne({ where: { rut: formatearRut(rut) } })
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
